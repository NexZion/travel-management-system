import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from 'src/database/prisma/prisma.service';
import { CreateReviewReportDto } from './dto/create-review-report.dto';
import { ListReviewReportsDto } from './dto/list-review-reports.dto';
import { ModerateReviewReportDto } from './dto/moderate-review-report.dto';

const reportRelations = {
  review: {
    select: {
      id: true,
      title: true,
      comment: true,
      moderationStatus: true,
      moderationReason: true,
      moderatedAt: true,
      vendor: { select: { id: true, name: true } },
    },
  },
  reporter: {
    select: {
      id: true,
      full_name: true,
    },
  },
} as const;

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async submitReport(
    reviewId: string,
    reporterId: string,
    dto: CreateReviewReportDto,
  ) {
    const review = await this.prisma.vendorReview.findUnique({
      where: { id: reviewId },
      select: { id: true },
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    try {
      return await this.prisma.reviewReport.create({
        data: {
          reviewId,
          reporterId,
          reason: dto.reason,
          details: dto.details || null,
        },
        include: reportRelations,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'You have already reported this review',
        );
      }

      throw error;
    }
  }

  async findMyReports(
    reporterId: string,
    query: ListReviewReportsDto,
  ) {
    const { page = 1, limit = 10, status } = query;
    const where = {
      reporterId,
      ...(status && { status }),
    };
    const [data, total] = await Promise.all([
      this.prisma.reviewReport.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: reportRelations,
      }),
      this.prisma.reviewReport.count({ where }),
    ]);

    return { data, page, limit, total };
  }

  async findAllReports(query: ListReviewReportsDto) {
    const { page = 1, limit = 10, status } = query;
    const where = status ? { status } : {};
    const [data, total] = await Promise.all([
      this.prisma.reviewReport.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: reportRelations,
      }),
      this.prisma.reviewReport.count({ where }),
    ]);

    return { data, page, limit, total };
  }

  async findReportById(id: string) {
    const report = await this.prisma.reviewReport.findUnique({
      where: { id },
      include: reportRelations,
    });

    if (!report) {
      throw new NotFoundException('Report not found');
    }

    return report;
  }

  async moderateReport(
    id: string,
    moderatorId: string,
    dto: ModerateReviewReportDto,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const report = await tx.reviewReport.findUnique({
        where: { id },
        select: { id: true, reviewId: true },
      });

      if (!report) {
        throw new NotFoundException('Report not found');
      }

      const review = await tx.vendorReview.findUnique({
        where: { id: report.reviewId },
        select: { moderationStatus: true },
      });

      if (!review) {
        throw new NotFoundException('Review not found');
      }

      const now = new Date();
      const resolutionComplete =
        dto.status === 'RESOLVED' || dto.status === 'DISMISSED';

      await tx.vendorReview.update({
        where: { id: report.reviewId },
        data: {
          moderationStatus: dto.reviewStatus,
          moderationReason: dto.reason || null,
          moderatedAt: now,
        },
      });

      await tx.reviewModerationHistory.create({
        data: {
          reviewId: report.reviewId,
          moderatorId,
          previousStatus: review.moderationStatus,
          newStatus: dto.reviewStatus,
          reason: dto.reason || null,
        },
      });

      return tx.reviewReport.update({
        where: { id },
        data: {
          status: dto.status,
          resolverId: moderatorId,
          resolutionNote: dto.resolutionNote || null,
          resolvedAt: resolutionComplete ? now : null,
        },
        include: reportRelations,
      });
    });
  }
}
