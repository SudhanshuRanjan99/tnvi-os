import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { DrizzleService } from '../../../database/drizzle.service';
import { users } from '../../../database/schema';
import { eq } from 'drizzle-orm';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    private drizzle: DrizzleService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: Buffer.from(config.get<string>('JWT_PUBLIC_KEY')!, 'base64').toString('utf8'),
      algorithms: ['RS256'],
    });
  }

  async validate(payload: { sub: string; orgId: string; sessionId: string; iat: number }) {
    const [user] = await this.drizzle.db
      .select({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        passwordChangedAt: users.passwordChangedAt,
        lockedUntil: users.lockedUntil,
      })
      .from(users)
      .where(eq(users.id, payload.sub));

    if (!user) throw new UnauthorizedException();

    // Reject token if issued before password change
    if (user.passwordChangedAt) {
      const passwordChangedTime = Math.floor(user.passwordChangedAt.getTime() / 1000);
      if (payload.iat < passwordChangedTime) throw new UnauthorizedException('Token expired after password change');
    }

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      orgId: payload.orgId,
      sessionId: payload.sessionId,
    };
  }
}