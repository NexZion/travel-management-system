import {
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { PrismaService } from '../../database/prisma/prisma.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { UserStatus } from './dto/update-user-status.dto';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

describe('UsersController admin routes', () => {
  let app: INestApplication;
  const userId = '2e3b2a1c-4d5e-678f-9012-3456789abcde';
  const roleId = '3e3b2a1c-4d5e-678f-9012-3456789abcde';
  const usersService = {
    findAll: jest.fn().mockResolvedValue({
      data: [],
      page: 1,
      limit: 10,
      total: 0,
    }),
    findById: jest.fn().mockResolvedValue({ id: userId }),
    updateStatus: jest.fn().mockResolvedValue({ id: userId }),
    assignRole: jest.fn().mockResolvedValue({ userId, roleId }),
    removeRole: jest.fn().mockResolvedValue({ userId, roleId }),
    getProfile: jest.fn(),
    updateProfile: jest.fn(),
    changePassword: jest.fn(),
  };
  const jwtService = {
    verify: jest.fn((token: string) => ({
      sub: token === 'admin-token' ? 'admin-user' : 'regular-user',
    })),
  };
  const prisma = {
    userRole: {
      findMany: jest.fn(({ where }: { where: { userId: string } }) =>
        Promise.resolve([
          {
            role: {
              name: where.userId === 'admin-user' ? 'ADMIN' : 'USER',
              permissions: [],
            },
          },
        ]),
      ),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        JwtAuthGuard,
        RolesGuard,
        { provide: JwtService, useValue: jwtService },
        { provide: Reflector, useValue: new Reflector() },
        { provide: PrismaService, useValue: prisma },
        { provide: UsersService, useValue: usersService },
      ],
    }).compile();

    app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterEach(async () => {
    await app.close();
    jest.clearAllMocks();
  });

  it('requires ADMIN for the existing user listing route', async () => {
    await request(app.getHttpServer())
      .get('/users')
      .set('Authorization', 'Bearer regular-token')
      .expect(403);

    await request(app.getHttpServer())
      .get('/users?page=2&limit=5&role=TRAVELER&status=ACTIVE&search=lee')
      .set('Authorization', 'Bearer admin-token')
      .expect(200);

    expect(usersService.findAll).toHaveBeenCalledWith({
      page: 2,
      limit: 5,
      role: 'TRAVELER',
      status: UserStatus.ACTIVE,
      search: 'lee',
    });
  });

  it('validates pagination, status, and IDs', async () => {
    await request(app.getHttpServer())
      .get('/users?page=0')
      .set('Authorization', 'Bearer admin-token')
      .expect(400);

    await request(app.getHttpServer())
      .get('/users?status=INVALID')
      .set('Authorization', 'Bearer admin-token')
      .expect(400);

    await request(app.getHttpServer())
      .get('/users/not-a-uuid')
      .set('Authorization', 'Bearer admin-token')
      .expect(400);
  });

  it('allows ADMIN to retrieve user details', async () => {
    await request(app.getHttpServer())
      .get(`/users/${userId}`)
      .set('Authorization', 'Bearer admin-token')
      .expect(200);

    expect(usersService.findById).toHaveBeenCalledWith(userId);
  });

  it('uses the authenticated admin as actor for status changes', async () => {
    await request(app.getHttpServer())
      .patch(`/users/${userId}/status`)
      .set('Authorization', 'Bearer admin-token')
      .send({ status: 'SUSPENDED' })
      .expect(200);

    expect(usersService.updateStatus).toHaveBeenCalledWith(
      userId,
      UserStatus.SUSPENDED,
      'admin-user',
    );
  });

  it('validates role assignment and derives the actor from the token', async () => {
    await request(app.getHttpServer())
      .post(`/users/${userId}/roles`)
      .set('Authorization', 'Bearer admin-token')
      .send({ roleId, actorId: 'other-user' })
      .expect(400);

    await request(app.getHttpServer())
      .post(`/users/${userId}/roles`)
      .set('Authorization', 'Bearer admin-token')
      .send({ roleId })
      .expect(201);

    expect(usersService.assignRole).toHaveBeenCalledWith(
      userId,
      { roleId },
      'admin-user',
    );
  });

  it('requires ADMIN to remove a role assignment', async () => {
    await request(app.getHttpServer())
      .delete(`/users/${userId}/roles/${roleId}`)
      .set('Authorization', 'Bearer regular-token')
      .expect(403);

    await request(app.getHttpServer())
      .delete(`/users/${userId}/roles/${roleId}`)
      .set('Authorization', 'Bearer admin-token')
      .expect(200);

    expect(usersService.removeRole).toHaveBeenCalledWith(
      userId,
      roleId,
      'admin-user',
    );
  });
});
