import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './strategies/jwt.strategy';

@Module({
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const privateKeyBase64 = config.get<string>('JWT_PRIVATE_KEY')!;
        const publicKeyBase64 = config.get<string>('JWT_PUBLIC_KEY')!;
        
        const privateKey = Buffer.from(privateKeyBase64, 'base64').toString('utf8');
        const publicKey = Buffer.from(publicKeyBase64, 'base64').toString('utf8');

        console.log('Private key starts with:', privateKey.substring(0, 50));
        console.log('Public key starts with:', publicKey.substring(0, 50));

        return {
          privateKey,
          publicKey,
          signOptions: {
            algorithm: 'RS256',
            expiresIn: '15m',
          },
        };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [AuthService, JwtModule],
})
export class AuthModule {}