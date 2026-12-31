import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { JWT_REFRESH_EXPIRES_IN_SECONDS } from '../../config/jwt.config';

@Injectable()
export class TokenService {
  constructor(private jwtService: JwtService) {}

  generateAccessToken(user: any) {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      permissions: user.permissions || [],
    };

    return this.jwtService.sign(payload);
  }

  generateRefreshToken(user: any) {
    return this.jwtService.sign(
      {
        sub: user.id,
      },
      {
        expiresIn: JWT_REFRESH_EXPIRES_IN_SECONDS,
        secret: process.env.JWT_REFRESH_SECRET,
      },
    );
  }
}