import { NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/database/prisma/prisma.service';
import { GetNotificationsDto } from './dto/get-notifications.dto';
import { NotificationsService } from './notifications.service';

describe('NotificationsService', () => {
  const notificationId = '2e3b2a1c-4d5e-678f-9012-3456789abcde';
  const recipient = {
    status: 'PENDING',
    deliveredAt: null,
    readAt: null,
    notification: {
      id: notificationId,
      type: 'TRIP_UPDATE',
      title: 'Trip updated',
      body: 'Your itinerary changed.',
      data: { tripId: 'trip-id' },
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
    },
  };
  let service: NotificationsService;
  let prisma: {
    notificationRecipient: {
      findMany: jest.Mock;
      count: jest.Mock;
      findFirst: jest.Mock;
      update: jest.Mock;
      updateMany: jest.Mock;
    };
  };

  beforeEach(() => {
    prisma = {
      notificationRecipient: {
        findMany: jest.fn().mockResolvedValue([recipient]),
        count: jest.fn().mockResolvedValue(1),
        findFirst: jest.fn().mockResolvedValue(recipient),
        update: jest.fn().mockResolvedValue({}),
        updateMany: jest.fn().mockResolvedValue({ count: 2 }),
      },
    };
    service = new NotificationsService(
      prisma as unknown as PrismaService,
    );
  });

  it('lists only the authenticated user notifications with pagination', async () => {
    const query: GetNotificationsDto = { page: 2, limit: 5 };

    await expect(
      service.findForUser('user-id', query),
    ).resolves.toEqual({
      data: [
        {
          ...recipient.notification,
          status: 'PENDING',
          deliveredAt: null,
          readAt: null,
          isRead: false,
        },
      ],
      page: 2,
      limit: 5,
      total: 1,
    });
    expect(prisma.notificationRecipient.findMany).toHaveBeenCalledWith({
      where: { userId: 'user-id' },
      skip: 5,
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: expect.any(Object),
    });
    expect(prisma.notificationRecipient.count).toHaveBeenCalledWith({
      where: { userId: 'user-id' },
    });
  });

  it('filters unread and read recipients using readAt', async () => {
    await service.findForUser('user-id', {
      page: 1,
      limit: 10,
      read: 'unread',
    });
    expect(prisma.notificationRecipient.findMany).toHaveBeenLastCalledWith(
      expect.objectContaining({
        where: { userId: 'user-id', readAt: null },
      }),
    );

    await service.findForUser('user-id', {
      page: 1,
      limit: 10,
      read: 'read',
    });
    expect(prisma.notificationRecipient.findMany).toHaveBeenLastCalledWith(
      expect.objectContaining({
        where: { userId: 'user-id', readAt: { not: null } },
      }),
    );
  });

  it('returns an empty paginated result when the user has no notifications', async () => {
    prisma.notificationRecipient.findMany.mockResolvedValue([]);
    prisma.notificationRecipient.count.mockResolvedValue(0);

    await expect(
      service.findForUser('user-id', { page: 1, limit: 10 }),
    ).resolves.toEqual({
      data: [],
      page: 1,
      limit: 10,
      total: 0,
    });
  });

  it('counts unread notifications only for the authenticated user', async () => {
    await expect(service.getUnreadCount('user-id')).resolves.toEqual({
      count: 1,
    });
    expect(prisma.notificationRecipient.count).toHaveBeenCalledWith({
      where: { userId: 'user-id', readAt: null },
    });
  });

  it('retrieves a notification only through its user recipient', async () => {
    await expect(
      service.findOneForUser(notificationId, 'user-id'),
    ).resolves.toMatchObject({
      id: notificationId,
      isRead: false,
    });
    expect(prisma.notificationRecipient.findFirst).toHaveBeenCalledWith({
      where: { notificationId, userId: 'user-id' },
      select: expect.any(Object),
    });
  });

  it('returns not found when the notification is not assigned to the user', async () => {
    prisma.notificationRecipient.findFirst.mockResolvedValue(null);

    await expect(
      service.findOneForUser(notificationId, 'other-user'),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('marks a user notification as read without changing delivery status', async () => {
    prisma.notificationRecipient.findFirst
      .mockResolvedValueOnce({ id: 'recipient-id' })
      .mockResolvedValueOnce({
        ...recipient,
        readAt: new Date(),
      });

    const result = await service.markRead(notificationId, 'user-id');

    expect(prisma.notificationRecipient.update).toHaveBeenCalledWith({
      where: {
        notificationId_userId: { notificationId, userId: 'user-id' },
      },
      data: { readAt: expect.any(Date) },
    });
    expect(result.status).toBe('PENDING');
    expect(result.isRead).toBe(true);
  });

  it('does not mark another user notification as read', async () => {
    prisma.notificationRecipient.findFirst.mockResolvedValue(null);

    await expect(
      service.markRead(notificationId, 'user-id'),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(prisma.notificationRecipient.update).not.toHaveBeenCalled();
  });

  it('marks all unread notifications as read only for the authenticated user', async () => {
    await expect(service.markAllRead('user-id')).resolves.toEqual({
      count: 2,
    });
    expect(prisma.notificationRecipient.updateMany).toHaveBeenCalledWith({
      where: { userId: 'user-id', readAt: null },
      data: { readAt: expect.any(Date) },
    });
  });
});
