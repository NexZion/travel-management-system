import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service.ts';
import { PrismaService } from '../../database/prisma/prisma.service.ts';
import { TokenService } from './token.service.ts';
import { AuditService } from '../../common/services/audit.service.ts';
import { EmailUtil } from './utils/email.util.ts';
import { PasswordUtil } from './utils/password.util.ts';
import { UnauthorizedException } from '@nestjs/common';
import { JWT_REFRESH_EXPIRES_IN_SECONDS } from '../../config/jwt.config';

describe('AuthService', () => {
  let service: AuthService;
  let prisma: {
    user: {
      findUnique: jest.Mock;
      create: jest.Mock;
    };
    role: {
      upsert: jest.Mock;
    };
    emailVerification: {
      create: jest.Mock;
    };
    refreshToken: {
      create: jest.Mock;
      findUnique: jest.Mock;
    };
  };
  let tokenService: {
    generateAccessToken: jest.Mock;
    generateRefreshToken: jest.Mock;
  };
  let auditService: {
    log: jest.Mock;
  };

  beforeEach(async () => {
    prisma = {
      user: {
        findUnique: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockResolvedValue({
          id: 'user-id',
          full_name: 'Test User',
          email: 'test@example.com',
          phone: '1234567890',
        }),
      },
      role: {
        upsert: jest.fn().mockResolvedValue({ id: 'user-role-id' }),
      },
      emailVerification: {
        create: jest.fn().mockResolvedValue({}),
      },
      refreshToken: {
        create: jest.fn().mockResolvedValue({}),
        findUnique: jest.fn(),
      },
    };
    tokenService = {
      generateAccessToken: jest.fn().mockReturnValue('access-token'),
      generateRefreshToken: jest.fn().mockReturnValue('refresh-token'),
    };
    auditService = {
      log: jest.fn().mockResolvedValue({}),
    };
    jest.spyOn(PasswordUtil, 'hashPassword').mockResolvedValue('hashed-password');
    jest.spyOn(EmailUtil, 'sendVerificationEmail').mockImplementation(() => undefined);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: TokenService, useValue: tokenService },
        { provide: AuditService, useValue: auditService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('creates the default role and assigns it when registering a user', async () => {
    await service.register({
      full_name: 'Test User',
      email: 'test@example.com',
      phone: '1234567890',
      password: 'password123',
    });

    expect(prisma.role.upsert).toHaveBeenCalledWith({
      where: { name: 'USER' },
      update: {},
      create: {
        name: 'USER',
        description: 'Default user role',
      },
    });
    expect(prisma.user.create).toHaveBeenCalledWith({
      data: {
        full_name: 'Test User',
        email: 'test@example.com',
        phone: '1234567890',
        password: 'hashed-password',
        roles: {
          create: {
            role: {
              connect: { id: 'user-role-id' },
            },
          },
        },
      },
    });
  });

  it('rejects a revoked refresh token', async () => {
    prisma.refreshToken.findUnique.mockResolvedValue({
      revoked: true,
      expiresAt: new Date(Date.now() + 60_000),
      userId: 'user-id',
    });

    await expect(service.refresh('refresh-token')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
  });

  it('rejects an expired refresh token', async () => {
    prisma.refreshToken.findUnique.mockResolvedValue({
      revoked: false,
      expiresAt: new Date(Date.now() - 1),
      userId: 'user-id',
    });

    await expect(service.refresh('refresh-token')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
  });

  it('accepts a live refresh token and issues a new access token', async () => {
    prisma.refreshToken.findUnique.mockResolvedValue({
      revoked: false,
      expiresAt: new Date(Date.now() + 60_000),
      userId: 'user-id',
    });
    prisma.user.findUnique.mockResolvedValue({
      id: 'user-id',
      email: 'test@example.com',
    });

    await expect(service.refresh('refresh-token')).resolves.toEqual({
      access_token: 'access-token',
    });
    expect(tokenService.generateAccessToken).toHaveBeenCalledWith({
      id: 'user-id',
      email: 'test@example.com',
    });
  });

  it('uses the shared refresh-token TTL when persisting a registration token', async () => {
    const before = Date.now();

    await service.register({
      full_name: 'Test User',
      email: 'test@example.com',
      phone: '1234567890',
      password: 'password123',
    });

    const [{ data }] = prisma.refreshToken.create.mock.calls[0];
    expect(data.expiresAt.getTime()).toBeGreaterThanOrEqual(
      before + JWT_REFRESH_EXPIRES_IN_SECONDS * 1000,
    );
    expect(data.expiresAt.getTime()).toBeLessThanOrEqual(
      Date.now() + JWT_REFRESH_EXPIRES_IN_SECONDS * 1000,
    );
  });
});
