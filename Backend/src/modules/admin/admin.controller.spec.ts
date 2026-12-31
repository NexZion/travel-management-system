import {
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { PrismaService } from 'src/database/prisma/prisma.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';

describe('AdminController', () => {
  let app: INestApplication;
  const adminService = {
    getDashboardStats: jest.fn().mockResolvedValue({ users: { total: 1 } }),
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
      controllers: [AdminController],
      providers: [
        JwtAuthGuard,
        RolesGuard,
        { provide: JwtService, useValue: jwtService },
        { provide: Reflector, useValue: new Reflector() },
        { provide: PrismaService, useValue: prisma },
        { provide: AdminService, useValue: adminService },
      ],
    }).compile();

    app = module.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ transform: true }));
    await app.init();
  });

  afterEach(async () => {
    await app.close();
    jest.clearAllMocks();
  });

  it('requires authentication and ADMIN role for dashboard statistics', async () => {
    await request(app.getHttpServer())
      .get('/admin/dashboard')
      .expect(401);

    await request(app.getHttpServer())
      .get('/admin/dashboard')
      .set('Authorization', 'Bearer regular-token')
      .expect(403);

    await request(app.getHttpServer())
      .get('/admin/dashboard')
      .set('Authorization', 'Bearer admin-token')
      .expect(200);

    expect(adminService.getDashboardStats).toHaveBeenCalledTimes(1);
  });
});
