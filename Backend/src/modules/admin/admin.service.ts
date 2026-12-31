import { Injectable } from '@nestjs/common';
import { UserStatus } from '@prisma/client';
import { PrismaService } from 'src/database/prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboardStats() {
    const [
      totalUsers,
      activeUsers,
      inactiveUsers,
      totalDestinations,
      totalTrips,
      totalVendors,
      pendingReviewReports,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { status: UserStatus.ACTIVE } }),
      this.prisma.user.count({
        where: { status: { not: UserStatus.ACTIVE } },
      }),
      this.prisma.destination.count(),
      this.prisma.trip.count({ where: { deletedAt: null } }),
      this.prisma.vendor.count(),
      this.prisma.reviewReport.count({
        where: { status: { in: ['OPEN', 'UNDER_REVIEW'] } },
      }),
    ]);

    return {
      users: {
        total: totalUsers,
        active: activeUsers,
        inactive: inactiveUsers,
      },
      destinations: totalDestinations,
      trips: totalTrips,
      vendors: totalVendors,
      pendingReviewReports,
    };
  }
}
