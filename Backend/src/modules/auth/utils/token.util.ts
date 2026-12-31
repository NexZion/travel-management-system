import { JwtService } from '@nestjs/jwt';

export class TokenUtil {

  static generateAccessToken(
    jwtService: JwtService,
    payload: any,
  ) {

    return jwtService.sign(payload);
  }
}