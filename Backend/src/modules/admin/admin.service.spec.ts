import { UserStatus } from '@prisma/client';
import { PrismaService } from 'src/database/prisma/prisma.service';
import { AdminService } from './admin.service';

describe('AdminService', () => {
  it('returns aggregate dashboard statistics from existing models', async () => {
    const prisma = {
      user: { count: jest.fn()
        .mockResolvedValueOnce(12)
        .mockResolvedValueOnce(9)
        .mockResolvedValueOnce(3) },
      destination: { count: jest.fn().mockResolvedValue(24) },
      trip: { count: jest.fn().mockResolvedValue(18) },
      vendor: { count: jest.fn().mockResolvedValue(7) },
      reviewReport: { count: jest.fn().mockResolvedValue(2) },
    };
    const service = new AdminService(prisma as unknown as PrismaService);

    await expect(service.getDashboardStats()).resolves.toEqual({
      users: { total: 12, active: 9, inactive: 3 },
      destinations: 24,
      trips: 18,
      vendors: 7,
      pendingReviewReports: 2,
    });
    expect(prisma.user.count).toHaveBeenNthCalledWith(2, {
      where: { status: UserStatus.ACTIVE },
    });
    expect(prisma.user.count).toHaveBeenNthCalledWith(3, {
      where: { status: { not: UserStatus.ACTIVE } },
    });
    expect(prisma.trip.count).toHaveBeenCalledWith({
      where: { deletedAt: null },
    });
    expect(prisma.reviewReport.count).toHaveBeenCalledWith({
      where: { status: { in: ['OPEN', 'UNDER_REVIEW'] } },
    });
  });
});
