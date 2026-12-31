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
import { NotificationsController } from './notifications.controller';
import { NotificationsService } from './notifications.service';

describe('NotificationsController', () => {
  let app: INestApplication;
  const notificationId = '2e3b2a1c-4d5e-678f-9012-3456789abcde';
  const notificationsService = {
    findForUser: jest.fn(),
    getUnreadCount: jest.fn(),
    findOneForUser: jest.fn(),
    markRead: jest.fn(),
    markAllRead: jest.fn(),
  };
  const jwtService = {
    verify: jest.fn().mockReturnValue({ sub: 'authenticated-user' }),
  };
  const prisma = {
    userRole: {
      findMany: jest.fn().mockResolvedValue([]),
    },
  };

  beforeEach(async () => {
    notificationsService.findForUser.mockResolvedValue({
      data: [],
      page: 1,
      limit: 10,
      total: 0,
    });
    notificationsService.getUnreadCount.mockResolvedValue({ count: 0 });
    notificationsService.findOneForUser.mockResolvedValue({ id: notificationId });
    notificationsService.markRead.mockResolvedValue({ id: notificationId });
    notificationsService.markAllRead.mockResolvedValue({ count: 0 });

    const module: TestingModule = await Test.createTestingModule({
      controllers: [NotificationsController],
      providers: [
        JwtAuthGuard,
        { provide: JwtService, useValue: jwtService },
        { provide: Reflector, useValue: new Reflector() },
        { provide: PrismaService, useValue: prisma },
        { provide: NotificationsService, useValue: notificationsService },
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

  it('requires authentication', async () => {
    await request(app.getHttpServer())
      .get('/notifications')
      .expect(401);
    expect(notificationsService.findForUser).not.toHaveBeenCalled();
  });

  it('uses the authenticated user for listing and rejects submitted user IDs', async () => {
    await request(app.getHttpServer())
      .get('/notifications?page=2&limit=5&userId=other-user')
      .set('Authorization', 'Bearer valid-token')
      .expect(400);

    await request(app.getHttpServer())
      .get('/notifications?page=2&limit=5')
      .set('Authorization', 'Bearer valid-token')
      .expect(200);

    expect(notificationsService.findForUser).toHaveBeenCalledWith(
      'authenticated-user',
      { page: 2, limit: 5 },
    );
  });

  it('rejects invalid pagination and read filters', async () => {
    await request(app.getHttpServer())
      .get('/notifications?page=0')
      .set('Authorization', 'Bearer valid-token')
      .expect(400);

    await request(app.getHttpServer())
      .get('/notifications?read=unknown')
      .set('Authorization', 'Bearer valid-token')
      .expect(400);
  });

  it('validates notification UUIDs', async () => {
    await request(app.getHttpServer())
      .get('/notifications/not-a-uuid')
      .set('Authorization', 'Bearer valid-token')
      .expect(400);
  });

  it('uses the authenticated user for notification read actions', async () => {
    await request(app.getHttpServer())
      .patch(`/notifications/${notificationId}/read`)
      .set('Authorization', 'Bearer valid-token')
      .send({ userId: 'other-user' })
      .expect(200);

    await request(app.getHttpServer())
      .patch('/notifications/read-all')
      .set('Authorization', 'Bearer valid-token')
      .expect(200);

    expect(notificationsService.markRead).toHaveBeenCalledWith(
      notificationId,
      'authenticated-user',
    );
    expect(notificationsService.markAllRead).toHaveBeenCalledWith(
      'authenticated-user',
    );
  });
});
