import {
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Reflector } from '@nestjs/core';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { PrismaService } from 'src/database/prisma/prisma.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';

describe('ReportsController', () => {
  let app: INestApplication;
  const reportId = '2e3b2a1c-4d5e-678f-9012-3456789abcde';
  const reviewId = '3e3b2a1c-4d5e-678f-9012-3456789abcde';
  const reportsService = {
    submitReport: jest.fn().mockResolvedValue({ id: reportId }),
    findMyReports: jest.fn().mockResolvedValue({
      data: [],
      page: 1,
      limit: 10,
      total: 0,
    }),
    findAllReports: jest.fn().mockResolvedValue({
      data: [],
      page: 1,
      limit: 10,
      total: 0,
    }),
    findReportById: jest.fn().mockResolvedValue({ id: reportId }),
    moderateReport: jest.fn().mockResolvedValue({ id: reportId }),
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
      controllers: [ReportsController],
      providers: [
        JwtAuthGuard,
        RolesGuard,
        { provide: JwtService, useValue: jwtService },
        { provide: Reflector, useValue: new Reflector() },
        { provide: PrismaService, useValue: prisma },
        { provide: ReportsService, useValue: reportsService },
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

  it('requires authentication to submit reports', async () => {
    await request(app.getHttpServer())
      .post(`/reports/reviews/${reviewId}`)
      .send({ reason: 'Spam' })
      .expect(401);
  });

  it('rejects invalid report fields and client-supplied reporter IDs', async () => {
    await request(app.getHttpServer())
      .post(`/reports/reviews/${reviewId}`)
      .set('Authorization', 'Bearer regular-token')
      .send({ reason: '  ' })
      .expect(400);

    await request(app.getHttpServer())
      .post(`/reports/reviews/${reviewId}`)
      .set('Authorization', 'Bearer regular-token')
      .send({ reason: 'Spam', reporterId: 'someone-else' })
      .expect(400);
  });

  it('submits reports with the authenticated user and validates review IDs', async () => {
    await request(app.getHttpServer())
      .post(`/reports/reviews/${reviewId}`)
      .set('Authorization', 'Bearer regular-token')
      .send({ reason: 'Spam' })
      .expect(201);

    expect(reportsService.submitReport).toHaveBeenCalledWith(
      reviewId,
      'regular-user',
      { reason: 'Spam' },
    );

    await request(app.getHttpServer())
      .post('/reports/reviews/not-a-uuid')
      .set('Authorization', 'Bearer regular-token')
      .send({ reason: 'Spam' })
      .expect(400);
  });

  it('lists only the authenticated user reports and does not accept a reporter ID', async () => {
    await request(app.getHttpServer())
      .get('/reports/me?reporterId=someone-else')
      .set('Authorization', 'Bearer regular-token')
      .expect(400);

    await request(app.getHttpServer())
      .get('/reports/me')
      .set('Authorization', 'Bearer regular-token')
      .expect(200);

    expect(reportsService.findMyReports).toHaveBeenCalledWith(
      'regular-user',
      { page: 1, limit: 10 },
    );
  });

  it('denies regular users access to admin report endpoints', async () => {
    await request(app.getHttpServer())
      .get('/reports/admin')
      .set('Authorization', 'Bearer regular-token')
      .expect(403);

    expect(reportsService.findAllReports).not.toHaveBeenCalled();
  });

  it('allows administrators to list and moderate reports', async () => {
    await request(app.getHttpServer())
      .get('/reports/admin?status=OPEN')
      .set('Authorization', 'Bearer admin-token')
      .expect(200);

    await request(app.getHttpServer())
      .patch(`/reports/admin/${reportId}/moderate`)
      .set('Authorization', 'Bearer admin-token')
      .send({
        status: 'RESOLVED',
        reviewStatus: 'HIDDEN',
        reason: 'Policy violation',
      })
      .expect(200);

    expect(reportsService.findAllReports).toHaveBeenCalledWith({
      page: 1,
      limit: 10,
      status: 'OPEN',
    });
    expect(reportsService.moderateReport).toHaveBeenCalledWith(
      reportId,
      'admin-user',
      {
        status: 'RESOLVED',
        reviewStatus: 'HIDDEN',
        reason: 'Policy violation',
      },
    );
  });

  it('rejects invalid report status and moderation decisions', async () => {
    await request(app.getHttpServer())
      .get('/reports/admin?status=INVALID')
      .set('Authorization', 'Bearer admin-token')
      .expect(400);

    await request(app.getHttpServer())
      .patch(`/reports/admin/${reportId}/moderate`)
      .set('Authorization', 'Bearer admin-token')
      .send({ status: 'INVALID', reviewStatus: 'INVALID' })
      .expect(400);
  });
});
