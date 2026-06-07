import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  UseGuards,
  Req,
  HttpCode,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtGuard } from './guards/jwt.guard';
import { Request } from 'express';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  async register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @HttpCode(200)
  async login(@Body() dto: LoginDto, @Req() req: Request) {
    return this.authService.login(
      dto,
      req.ip,
      req.headers['user-agent'],
    );
  }

  @Post('refresh')
  @HttpCode(200)
  async refresh(@Body() body: { refreshToken: string; sessionId: string }) {
    return this.authService.refresh(body.refreshToken, body.sessionId);
  }

  @Post('logout')
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @HttpCode(200)
  async logout(@Req() req: any) {
    return this.authService.logout(req.user.sessionId);
  }

  @Get('me')
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  async getMe(@Req() req: any) {
    return this.authService.getMe(req.user.id, req.user.orgId);
  }

  @Get('sessions')
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  async getSessions(@Req() req: any) {
    return this.authService.getSessions(req.user.id);
  }

  @Delete('sessions/:id')
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @HttpCode(204)
  async revokeSession(@Param('id') id: string, @Req() req: any) {
    return this.authService.revokeSession(id, req.user.id);
  }
}