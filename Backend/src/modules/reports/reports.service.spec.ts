import {
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from 'src/database/prisma/prisma.service';
import { CreateReviewReportDto } from './dto/create-review-report.dto';
import {
  ListReviewReportsDto,
  ReviewReportStatus,
} from './dto/list-review-reports.dto';
import {
  ModerateReviewReportDto,
  ReviewModerationStatus,
} from './dto/moderate-review-report.dto';
import { ReportsService } from './reports.service';

describe('ReportsService', () => {
  const reportId = '2e3b2a1c-4d5e-678f-9012-3456789abcde';
  const reviewId = '3e3b2a1c-4d5e-678f-9012-3456789abcde';
  let service: ReportsService;
  let prisma: any;
  let transaction: any;

  beforeEach(() => {
    transaction = {
      reviewReport: {
        findUnique: jest.fn().mockResolvedValue({
          id: reportId,
          reviewId,
        }),
        update: jest.fn().mockResolvedValue({ id: reportId }),
      },
      vendorReview: {
        findUnique: jest.fn().mockResolvedValue({
          moderationStatus: 'PENDING',
        }),
        update: jest.fn().mockResolvedValue({ id: reviewId }),
      },
      reviewModerationHistory: {
        create: jest.fn().mockResolvedValue({ id: 'history-id' }),
      },
    };
    prisma = {
      vendorReview: {
        findUnique: jest.fn().mockResolvedValue({ id: reviewId }),
      },
      reviewReport: {
        create: jest.fn().mockResolvedValue({ id: reportId }),
        findMany: jest.fn().mockResolvedValue([{ id: reportId }]),
        count: jest.fn().mockResolvedValue(1),
        findUnique: jest.fn().mockResolvedValue({ id: reportId }),
      },
      $transaction: jest.fn((callback) => callback(transaction)),
    };
    service = new ReportsService(prisma as PrismaService);
  });

  it('submits a report for an existing review using the authenticated reporter', async () => {
    const dto: CreateReviewReportDto = {
      reason: 'Inaccurate information',
      details: 'The service described was not provided.',
    };

    await service.submitReport(reviewId, 'reporter-id', dto);

    expect(prisma.vendorReview.findUnique).toHaveBeenCalledWith({
      where: { id: reviewId },
      select: { id: true },
    });
    expect(prisma.reviewReport.create).toHaveBeenCalledWith({
      data: {
        reviewId,
        reporterId: 'reporter-id',
        reason: dto.reason,
        details: dto.details,
      },
      include: expect.any(Object),
    });
  });

  it('rejects a report for a nonexistent review', async () => {
    prisma.vendorReview.findUnique.mockResolvedValue(null);

    await expect(
      service.submitReport(reviewId, 'reporter-id', { reason: 'Spam' }),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(prisma.reviewReport.create).not.toHaveBeenCalled();
  });

  it('converts the unique review/reporter constraint into a conflict', async () => {
    prisma.reviewReport.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('Duplicate report', {
        code: 'P2002',
        clientVersion: 'test',
      }),
    );

    await expect(
      service.submitReport(reviewId, 'reporter-id', { reason: 'Spam' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('lists only the current user reports with pagination and status filtering', async () => {
    const query: ListReviewReportsDto = {
      page: 2,
      limit: 5,
      status: ReviewReportStatus.OPEN,
    };

    await expect(
      service.findMyReports('reporter-id', query),
    ).resolves.toEqual({
      data: [{ id: reportId }],
      page: 2,
      limit: 5,
      total: 1,
    });
    expect(prisma.reviewReport.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { reporterId: 'reporter-id', status: 'OPEN' },
        skip: 5,
        take: 5,
      }),
    );
    expect(prisma.reviewReport.count).toHaveBeenCalledWith({
      where: { reporterId: 'reporter-id', status: 'OPEN' },
    });
  });

  it('lists reports for moderation and filters by existing report status', async () => {
    await service.findAllReports({
      page: 1,
      limit: 10,
      status: ReviewReportStatus.UNDER_REVIEW,
    });

    expect(prisma.reviewReport.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { status: 'UNDER_REVIEW' },
      }),
    );
  });

  it('retrieves a report by ID and returns not found for missing reports', async () => {
    prisma.reviewReport.findUnique.mockResolvedValueOnce({ id: reportId });
    await expect(service.findReportById(reportId)).resolves.toEqual({
      id: reportId,
    });

    prisma.reviewReport.findUnique.mockResolvedValueOnce(null);
    await expect(
      service.findReportById(reportId),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('updates report and review status and records moderation history transactionally', async () => {
    const dto: ModerateReviewReportDto = {
      status: ReviewReportStatus.RESOLVED,
      reviewStatus: ReviewModerationStatus.HIDDEN,
      reason: 'Policy violation',
      resolutionNote: 'Review hidden after investigation.',
    };

    await service.moderateReport(reportId, 'moderator-id', dto);

    expect(prisma.$transaction).toHaveBeenCalled();
    expect(transaction.vendorReview.update).toHaveBeenCalledWith({
      where: { id: reviewId },
      data: {
        moderationStatus: 'HIDDEN',
        moderationReason: 'Policy violation',
        moderatedAt: expect.any(Date),
      },
    });
    expect(transaction.reviewModerationHistory.create).toHaveBeenCalledWith({
      data: {
        reviewId,
        moderatorId: 'moderator-id',
        previousStatus: 'PENDING',
        newStatus: 'HIDDEN',
        reason: 'Policy violation',
      },
    });
    expect(transaction.reviewReport.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: reportId },
        data: expect.objectContaining({
          status: 'RESOLVED',
          resolverId: 'moderator-id',
          resolutionNote: 'Review hidden after investigation.',
          resolvedAt: expect.any(Date),
        }),
      }),
    );
  });

  it('does not moderate a missing report', async () => {
    transaction.reviewReport.findUnique.mockResolvedValue(null);

    await expect(
      service.moderateReport(reportId, 'moderator-id', {
        status: ReviewReportStatus.DISMISSED,
        reviewStatus: ReviewModerationStatus.APPROVED,
      }),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(transaction.vendorReview.update).not.toHaveBeenCalled();
    expect(transaction.reviewModerationHistory.create).not.toHaveBeenCalled();
  });
});
