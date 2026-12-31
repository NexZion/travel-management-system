import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/database/prisma/prisma.service';
import { GetNotificationsDto } from './dto/get-notifications.dto';

interface NotificationRecipientRecord {
  status: string;
  readAt: Date | null;
  deliveredAt: Date | null;
  notification: {
    id: string;
    type: string;
    title: string;
    body: string | null;
    data: unknown;
    createdAt: Date;
  };
}

const notificationRecipientSelect = {
  status: true,
  readAt: true,
  deliveredAt: true,
  notification: {
    select: {
      id: true,
      type: true,
      title: true,
      body: true,
      data: true,
      createdAt: true,
    },
  },
};

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  async findForUser(userId: string, query: GetNotificationsDto) {
    const { page = 1, limit = 10, read } = query;
    const where = {
      userId,
      ...(read === 'unread' && { readAt: null }),
      ...(read === 'read' && { readAt: { not: null } }),
    };

    const [recipients, total] = await Promise.all([
      this.prisma.notificationRecipient.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: notificationRecipientSelect,
      }),
      this.prisma.notificationRecipient.count({ where }),
    ]);

    return {
      data: recipients.map((recipient) =>
        this.toNotificationResponse(recipient),
      ),
      page,
      limit,
      total,
    };
  }

  async getUnreadCount(userId: string) {
    const count = await this.prisma.notificationRecipient.count({
      where: { userId, readAt: null },
    });

    return { count };
  }

  async findOneForUser(notificationId: string, userId: string) {
    const recipient = await this.prisma.notificationRecipient.findFirst({
      where: { notificationId, userId },
      select: notificationRecipientSelect,
    });

    if (!recipient) {
      throw new NotFoundException('Notification not found');
    }

    return this.toNotificationResponse(recipient);
  }

  async markRead(notificationId: string, userId: string) {
    const recipient = await this.prisma.notificationRecipient.findFirst({
      where: { notificationId, userId },
      select: { id: true },
    });

    if (!recipient) {
      throw new NotFoundException('Notification not found');
    }

    await this.prisma.notificationRecipient.update({
      where: {
        notificationId_userId: { notificationId, userId },
      },
      data: { readAt: new Date() },
    });

    return this.findOneForUser(notificationId, userId);
  }

  async markAllRead(userId: string) {
    const result = await this.prisma.notificationRecipient.updateMany({
      where: { userId, readAt: null },
      data: { readAt: new Date() },
    });

    return { count: result.count };
  }

  private toNotificationResponse(
    recipient: NotificationRecipientRecord,
  ) {
    return {
      ...recipient.notification,
      status: recipient.status,
      deliveredAt: recipient.deliveredAt,
      readAt: recipient.readAt,
      isRead: recipient.readAt !== null,
    };
  }
}
