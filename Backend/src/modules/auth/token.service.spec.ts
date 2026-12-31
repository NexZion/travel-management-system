import { JwtService } from '@nestjs/jwt';
import { JWT_REFRESH_EXPIRES_IN_SECONDS } from '../../config/jwt.config';
import { TokenService } from './token.service';
import { TokenUtil } from './utils/token.util';

describe('TokenService', () => {
  const accessSecret = 'test-access-secret';
  let jwtService: JwtService;
  let tokenService: TokenService;
  let originalRefreshSecret: string | undefined;

  beforeEach(() => {
    originalRefreshSecret = process.env.JWT_REFRESH_SECRET;
    process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';
    jwtService = new JwtService({
      secret: accessSecret,
      signOptions: { expiresIn: 900 },
    });
    tokenService = new TokenService(jwtService);
  });

  afterEach(() => {
    if (originalRefreshSecret === undefined) {
      delete process.env.JWT_REFRESH_SECRET;
    } else {
      process.env.JWT_REFRESH_SECRET = originalRefreshSecret;
    }
  });

  it('uses the configured JwtService expiry for access tokens', () => {
    const token = tokenService.generateAccessToken({
      id: 'user-id',
      email: 'test@example.com',
    });
    const claims = jwtService.verify<{ iat: number; exp: number }>(token, {
      secret: accessSecret,
    });

    expect(claims.exp - claims.iat).toBe(900);
  });

  it('uses the configured JwtService expiry for the legacy access-token helper', () => {
    const token = TokenUtil.generateAccessToken(jwtService, {
      sub: 'user-id',
    });
    const claims = jwtService.verify<{ iat: number; exp: number }>(token, {
      secret: accessSecret,
    });

    expect(claims.exp - claims.iat).toBe(900);
  });

  it('uses the shared seven-day expiry for refresh tokens', () => {
    const token = tokenService.generateRefreshToken({ id: 'user-id' });
    const claims = jwtService.verify<{ iat: number; exp: number }>(token, {
      secret: 'test-refresh-secret',
    });

    expect(claims.exp - claims.iat).toBe(JWT_REFRESH_EXPIRES_IN_SECONDS);
  });
});
