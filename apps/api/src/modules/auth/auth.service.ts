import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { DrizzleService } from '../../database/drizzle.service';
import { users, sessions, organizations, memberships } from '../../database/schema';
import { eq, and } from 'drizzle-orm';
import { createId } from '@paralleldrive/cuid2';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private drizzle: DrizzleService,
    private jwt: JwtService,
    private config: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    const db = this.drizzle.db;

    // Check email not already taken
    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, dto.email.toLowerCase()));

    if (existing) throw new ConflictException('Email already in use');

    const passwordHash = await bcrypt.hash(dto.password, 12);

    // Create user
    const [user] = await db
      .insert(users)
      .values({
        id: createId(),
        email: dto.email.toLowerCase(),
        passwordHash,
        firstName: dto.firstName,
        lastName: dto.lastName,
      })
      .returning({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
      });

    // Create organization
    const slug = dto.organizationName
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '') + '-' + createId().slice(0, 6);

    const [org] = await db
      .insert(organizations)
      .values({
        id: createId(),
        name: dto.organizationName,
        slug,
        modules: ['CRM', 'INVENTORY', 'FINANCE', 'DOCUMENTS'],
      })
      .returning({ id: organizations.id, name: organizations.name, slug: organizations.slug });

    // Add user as OWNER
    await db.insert(memberships).values({
      id: createId(),
      organizationId: org.id,
      userId: user.id,
      role: 'OWNER',
      joinedAt: new Date(),
    });

    return { user, organization: org };
  }

  async login(dto: LoginDto, ipAddress?: string, userAgent?: string) {
    const db = this.drizzle.db;

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, dto.email.toLowerCase()));

    // Never reveal if email exists or not
    if (!user || !user.passwordHash) throw new UnauthorizedException('Invalid credentials');

    // Check account lock
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      throw new UnauthorizedException('Account temporarily locked. Please try again later.');
    }

    const passwordValid = await bcrypt.compare(dto.password, user.passwordHash);

    if (!passwordValid) {
      const attempts = (user.failedLoginAttempts || 0) + 1;
      const updateData: any = { failedLoginAttempts: attempts };

      // Lock after 5 failed attempts for 15 minutes
      if (attempts >= 5) {
        updateData.lockedUntil = new Date(Date.now() + 15 * 60 * 1000);
        updateData.failedLoginAttempts = 0;
      }

      await db.update(users).set(updateData).where(eq(users.id, user.id));
      throw new UnauthorizedException('Invalid credentials');
    }

    // Reset failed attempts on success
    await db.update(users).set({ failedLoginAttempts: 0, lockedUntil: null }).where(eq(users.id, user.id));

    // Get user's first org
    const [membership] = await db
      .select({ organizationId: memberships.organizationId, role: memberships.role })
      .from(memberships)
      .where(eq(memberships.userId, user.id));

    if (!membership) throw new UnauthorizedException('No organization found');

    return this.issueTokens(user.id, membership.organizationId, ipAddress, userAgent);
  }

  async issueTokens(userId: string, orgId: string, ipAddress?: string, userAgent?: string) {
    const db = this.drizzle.db;
    const sessionId = createId();

    const accessToken = this.jwt.sign(
      { sub: userId, orgId, sessionId },
    );

    const refreshToken = createId() + createId();
    const hashedRefreshToken = await bcrypt.hash(refreshToken, 12);

    const expiresAt = new Date(Date.now() + this.config.get<number>('JWT_REFRESH_TTL', 604800) * 1000);

    await db.insert(sessions).values({
      id: sessionId,
      userId,
      hashedRefreshToken,
      ipAddress,
      userAgent,
      expiresAt,
    });

    return { accessToken, refreshToken, sessionId };
  }

  async refresh(refreshToken: string, sessionId: string) {
    const db = this.drizzle.db;

    const [session] = await db
      .select()
      .from(sessions)
      .where(eq(sessions.id, sessionId));

    if (!session || session.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const valid = await bcrypt.compare(refreshToken, session.hashedRefreshToken);
    if (!valid) throw new UnauthorizedException('Invalid refresh token');

    // Delete old session (rotation)
    await db.delete(sessions).where(eq(sessions.id, sessionId));

    // Get user's org
    const [membership] = await db
      .select({ organizationId: memberships.organizationId })
      .from(memberships)
      .where(eq(memberships.userId, session.userId));

    return this.issueTokens(session.userId, membership.organizationId);
  }

  async logout(sessionId: string) {
    await this.drizzle.db.delete(sessions).where(eq(sessions.id, sessionId));
  }

  async getMe(userId: string, orgId: string) {
    const db = this.drizzle.db;

    const [user] = await db
      .select({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        avatarUrl: users.avatarUrl,
        emailVerifiedAt: users.emailVerifiedAt,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, userId));

    if (!user) throw new NotFoundException('User not found');

    const [membership] = await db
      .select({
        organizationId: memberships.organizationId,
        role: memberships.role,
      })
      .from(memberships)
      .where(
        and(
          eq(memberships.userId, userId),
          eq(memberships.organizationId, orgId),
        ),
      );

    const [org] = await db
      .select({
        id: organizations.id,
        name: organizations.name,
        slug: organizations.slug,
        modules: organizations.modules,
        plan: organizations.plan,
      })
      .from(organizations)
      .where(eq(organizations.id, orgId));

    return { user, organization: org, role: membership?.role };
  }

  async getSessions(userId: string) {
    return this.drizzle.db
      .select({
        id: sessions.id,
        ipAddress: sessions.ipAddress,
        userAgent: sessions.userAgent,
        expiresAt: sessions.expiresAt,
        createdAt: sessions.createdAt,
      })
      .from(sessions)
      .where(eq(sessions.userId, userId));
  }

  async revokeSession(sessionId: string, userId: string) {
    const db = this.drizzle.db;
    const [session] = await db
      .select()
      .from(sessions)
      .where(and(eq(sessions.id, sessionId), eq(sessions.userId, userId)));

    if (!session) throw new NotFoundException('Session not found');
    await db.delete(sessions).where(eq(sessions.id, sessionId));
  }
}