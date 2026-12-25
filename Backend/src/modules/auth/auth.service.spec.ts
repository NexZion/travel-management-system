import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service.ts';
import { PrismaService } from '../../database/prisma/prisma.service.ts';
import { TokenService } from './token.service.ts';
import { AuditService } from '../../common/services/audit.service.ts';
import { EmailUtil } from './utils/email.util.ts';
import { PasswordUtil } from './utils/password.util.ts';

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
});
