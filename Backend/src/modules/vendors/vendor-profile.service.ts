import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  VendorBusinessType,
  Prisma,
  VendorDocumentStatus,
  VendorDocumentType,
  VendorProfileStatus,
} from '@prisma/client';
import { PrismaService } from 'src/database/prisma/prisma.service';
import { ReviewVendorDocumentDto } from './dto/review-vendor-document.dto';
import { ReviewVendorProfileDto } from './dto/review-vendor-profile.dto';
import { UpdateVendorProfileDto } from './dto/update-vendor-profile.dto';
import { VendorDocumentStorageService } from './vendor-document-storage.service';

const PROFILE_INCLUDE = {
  district: true,
  documents: {
    select: {
      id: true,
      type: true,
      status: true,
      reviewNote: true,
      originalName: true,
      mimeType: true,
      sizeBytes: true,
      uploadedAt: true,
      reviewedAt: true,
      history: {
        orderBy: { createdAt: 'desc' as const },
        select: {
          id: true,
          previousStatus: true,
          newStatus: true,
          note: true,
          createdAt: true,
          changedBy: { select: { id: true, full_name: true } },
        },
      },
    },
  },
  verificationHistory: {
    orderBy: { createdAt: 'desc' as const },
    select: {
      id: true,
      previousStatus: true,
      newStatus: true,
      note: true,
      createdAt: true,
      changedBy: { select: { id: true, full_name: true } },
    },
  },
} satisfies Prisma.VendorProfileInclude;

const DOCUMENT_SELECT = {
  id: true,
  vendorProfileId: true,
  type: true,
  status: true,
  reviewNote: true,
  originalName: true,
  mimeType: true,
  sizeBytes: true,
  uploadedAt: true,
  reviewedAt: true,
  history: {
    orderBy: { createdAt: 'desc' as const },
    select: {
      id: true,
      previousStatus: true,
      newStatus: true,
      note: true,
      createdAt: true,
      changedBy: { select: { id: true, full_name: true } },
    },
  },
} satisfies Prisma.VendorDocumentSelect;

const MAX_VENDOR_DOCUMENT_SIZE_BYTES = 10 * 1024 * 1024;
const PENDING_CONTACT_FIELDS = new Set([
  'contactPhone',
  'contactEmail',
  'whatsapp',
]);

@Injectable()
export class VendorProfileService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly documentStorage: VendorDocumentStorageService,
  ) {}

  async getProfile(userId: string) {
    return this.prisma.vendorProfile.findUnique({
      where: { userId },
      include: PROFILE_INCLUDE,
    });
  }

  async getProfileOptions() {
    return this.prisma.district.findMany({
      orderBy: [{ province: 'asc' }, { name: 'asc' }],
      select: { id: true, name: true, province: true },
    });
  }

  async listProfilesForReview(status: VendorProfileStatus) {
    return this.prisma.vendorProfile.findMany({
      where: { verificationStatus: status },
      orderBy: { submittedAt: 'asc' },
      include: {
        ...PROFILE_INCLUDE,
        user: { select: { id: true, full_name: true, email: true } },
      },
    });
  }

  async updateProfile(userId: string, dto: UpdateVendorProfileDto) {
    await this.ensureEmailVerified(userId);

    const current = await this.prisma.vendorProfile.findUnique({
      where: { userId },
    });

    if (
      current?.verificationStatus === VendorProfileStatus.PENDING &&
      Object.keys(dto).some((field) => !PENDING_CONTACT_FIELDS.has(field))
    ) {
      throw new ForbiddenException(
        'Only contact details can be changed while verification is pending',
      );
    }

    if (dto.districtId) {
      const district = await this.prisma.district.findUnique({
        where: { id: dto.districtId },
        select: { id: true },
      });
      if (!district) {
        throw new BadRequestException('District not found');
      }
    }

    const latitude = dto.latitude ?? current?.latitude;
    const longitude = dto.longitude ?? current?.longitude;
    if (
      (dto.latitude !== undefined || dto.longitude !== undefined) &&
      (latitude === null ||
        latitude === undefined ||
        longitude === null ||
        longitude === undefined)
    ) {
      throw new BadRequestException(
        'Latitude and longitude must be provided together',
      );
    }

    return this.prisma.vendorProfile.upsert({
      where: { userId },
      create: {
        userId,
        ...dto,
      },
      update: dto,
      include: PROFILE_INCLUDE,
    });
  }

  async getVerificationHistory(userId: string) {
    const profile = await this.prisma.vendorProfile.findUnique({
      where: { userId },
      select: { id: true },
    });
    if (!profile) {
      throw new NotFoundException('Vendor profile not found');
    }

    return this.prisma.vendorVerificationHistory.findMany({
      where: { vendorProfileId: profile.id },
      orderBy: { createdAt: 'desc' },
      include: { changedBy: { select: { id: true, full_name: true } } },
    });
  }

  async getDocuments(userId: string) {
    const profile = await this.prisma.vendorProfile.findUnique({
      where: { userId },
      select: { id: true },
    });
    if (!profile) {
      throw new NotFoundException('Vendor profile not found');
    }

    return this.prisma.vendorDocument.findMany({
      where: { vendorProfileId: profile.id },
      orderBy: { uploadedAt: 'desc' },
      select: DOCUMENT_SELECT,
    });
  }

  async deleteDocument(userId: string, documentId: string) {
    await this.ensureEmailVerified(userId);
    const document = await this.prisma.vendorDocument.findFirst({
      where: { id: documentId, vendorProfile: { userId } },
      select: {
        id: true,
        filePath: true,
        status: true,
        vendorProfile: { select: { verificationStatus: true } },
      },
    });
    if (!document) {
      throw new NotFoundException('Vendor document not found');
    }
    this.ensureDocumentsCanChange(document.vendorProfile.verificationStatus);
    if (document.status === VendorDocumentStatus.APPROVED) {
      throw new ForbiddenException('Approved documents cannot be deleted');
    }

    await this.prisma.vendorDocument.delete({
      where: { id: document.id },
    });
    await this.documentStorage.remove(document.filePath);
    return { deleted: true };
  }

  async uploadDocument(
    userId: string,
    type: VendorDocumentType,
    file: { buffer: Buffer; originalname: string },
  ) {
    await this.ensureEmailVerified(userId);
    const profile = await this.prisma.vendorProfile.findUnique({
      where: { userId },
      select: { id: true, verificationStatus: true },
    });
    if (!profile) {
      throw new NotFoundException(
        'Create a vendor profile before uploading documents',
      );
    }
    this.ensureDocumentsCanChange(profile.verificationStatus);

    if (file.buffer.length > MAX_VENDOR_DOCUMENT_SIZE_BYTES) {
      throw new BadRequestException('Document must be 10 MB or smaller');
    }

    const stored = await this.documentStorage.store(file.buffer);
    const originalName = file.originalname
      .replace(/^.*[\\/]/, '')
      .replace(/[\u0000-\u001f\u007f]/g, '')
      .trim()
      .slice(0, 255);

    try {
      return await this.prisma.vendorDocument.create({
        data: {
          vendorProfileId: profile.id,
          type,
          filePath: stored.filePath,
          originalName: originalName || 'document',
          mimeType: stored.mimeType,
          sizeBytes: file.buffer.length,
        },
        select: DOCUMENT_SELECT,
      });
    } catch (error) {
      await this.documentStorage.remove(stored.filePath);
      throw error;
    }
  }

  async getOwnerDocument(userId: string, documentId: string) {
    const document = await this.prisma.vendorDocument.findFirst({
      where: { id: documentId, vendorProfile: { userId } },
      select: { filePath: true, mimeType: true, originalName: true },
    });
    if (!document) {
      throw new NotFoundException('Vendor document not found');
    }

    return {
      content: await this.documentStorage.read(document.filePath),
      mimeType: document.mimeType,
      originalName: document.originalName,
    };
  }

  async submitForVerification(userId: string) {
    await this.ensureEmailVerified(userId);

    return this.prisma.$transaction(async (tx) => {
      const profile = await tx.vendorProfile.findUnique({
        where: { userId },
      });

      if (!profile) {
        throw new NotFoundException(
          'Create a vendor profile before submitting',
        );
      }
      if (profile.verificationStatus === VendorProfileStatus.PENDING) {
        throw new BadRequestException('Vendor profile is already under review');
      }
      if (profile.verificationStatus === VendorProfileStatus.APPROVED) {
        throw new BadRequestException('Vendor profile is already approved');
      }

      this.validateProfileForSubmission(profile);

      const [documentCount, rejectedDocumentCount] = await Promise.all([
        tx.vendorDocument.count({
          where: { vendorProfileId: profile.id },
        }),
        tx.vendorDocument.count({
          where: {
            vendorProfileId: profile.id,
            status: VendorDocumentStatus.REJECTED,
          },
        }),
      ]);
      if (documentCount === 0) {
        throw new BadRequestException(
          'Upload at least one verification document before submitting',
        );
      }
      if (rejectedDocumentCount > 0) {
        throw new BadRequestException(
          'Remove rejected documents before resubmitting for verification',
        );
      }

      const updated = await tx.vendorProfile.updateMany({
        where: {
          id: profile.id,
          verificationStatus: profile.verificationStatus,
        },
        data: {
          verificationStatus: VendorProfileStatus.PENDING,
          verificationNote: null,
          submittedAt: new Date(),
        },
      });
      if (updated.count !== 1) {
        throw new BadRequestException(
          'Vendor profile changed while it was being submitted; try again',
        );
      }

      await tx.vendorVerificationHistory.create({
        data: {
          vendorProfileId: profile.id,
          previousStatus: profile.verificationStatus,
          newStatus: VendorProfileStatus.PENDING,
          changedById: userId,
        },
      });
      await this.notifyAdminsOfSubmission(tx, profile.id);

      return tx.vendorProfile.findUnique({
        where: { id: profile.id },
        include: PROFILE_INCLUDE,
      });
    });
  }

  async reviewProfile(
    profileId: string,
    reviewerId: string,
    dto: ReviewVendorProfileDto,
  ) {
    if (dto.status !== VendorProfileStatus.APPROVED && !dto.note?.trim()) {
      throw new BadRequestException(
        'A reason is required when requesting changes or rejecting a profile',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const profile = await tx.vendorProfile.findUnique({
        where: { id: profileId },
      });
      if (!profile) {
        throw new NotFoundException('Vendor profile not found');
      }
      if (profile.verificationStatus !== VendorProfileStatus.PENDING) {
        throw new BadRequestException(
          'Only profiles under review can be reviewed',
        );
      }

      if (dto.status === VendorProfileStatus.APPROVED) {
        const [documentCount, unapprovedCount] = await Promise.all([
          tx.vendorDocument.count({
            where: { vendorProfileId: profileId },
          }),
          tx.vendorDocument.count({
            where: {
              vendorProfileId: profileId,
              status: { not: VendorDocumentStatus.APPROVED },
            },
          }),
        ]);
        if (documentCount === 0 || unapprovedCount > 0) {
          throw new BadRequestException(
            'Approve all verification documents before approving the profile',
          );
        }
      }

      const changed = await tx.vendorProfile.updateMany({
        where: {
          id: profileId,
          verificationStatus: VendorProfileStatus.PENDING,
        },
        data: {
          verificationStatus: dto.status,
          verificationNote: dto.note?.trim() || null,
          verifiedAt:
            dto.status === VendorProfileStatus.APPROVED ? new Date() : null,
          verifiedById:
            dto.status === VendorProfileStatus.APPROVED ? reviewerId : null,
        },
      });
      if (changed.count !== 1) {
        throw new BadRequestException(
          'Vendor profile changed while it was being reviewed; try again',
        );
      }

      await tx.vendorVerificationHistory.create({
        data: {
          vendorProfileId: profileId,
          previousStatus: profile.verificationStatus,
          newStatus: dto.status,
          note: dto.note?.trim() || null,
          changedById: reviewerId,
        },
      });
      await this.notifyProfileOwner(tx, profile.userId, profileId, dto);

      return tx.vendorProfile.findUnique({
        where: { id: profileId },
        include: PROFILE_INCLUDE,
      });
    });
  }

  async reviewDocument(
    documentId: string,
    reviewerId: string,
    dto: ReviewVendorDocumentDto,
  ) {
    if (
      dto.status === VendorDocumentStatus.REJECTED &&
      !dto.reviewNote?.trim()
    ) {
      throw new BadRequestException(
        'A reason is required when rejecting a verification document',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const document = await tx.vendorDocument.findUnique({
        where: { id: documentId },
        include: { vendorProfile: true },
      });
      if (!document) {
        throw new NotFoundException('Vendor document not found');
      }
      if (
        document.vendorProfile.verificationStatus !==
          VendorProfileStatus.PENDING ||
        document.status !== VendorDocumentStatus.PENDING
      ) {
        throw new BadRequestException(
          'Only pending documents for profiles under review can be reviewed',
        );
      }

      const changed = await tx.vendorDocument.updateMany({
        where: { id: documentId, status: VendorDocumentStatus.PENDING },
        data: {
          status: dto.status,
          reviewNote: dto.reviewNote?.trim() || null,
          reviewedAt: new Date(),
        },
      });
      if (changed.count !== 1) {
        throw new BadRequestException(
          'Vendor document changed while it was being reviewed; try again',
        );
      }

      await tx.vendorDocumentHistory.create({
        data: {
          vendorDocumentId: documentId,
          previousStatus: document.status,
          newStatus: dto.status,
          note: dto.reviewNote?.trim() || null,
          changedById: reviewerId,
        },
      });

      if (dto.status === VendorDocumentStatus.REJECTED) {
        const profileChanged = await tx.vendorProfile.updateMany({
          where: {
            id: document.vendorProfileId,
            verificationStatus: VendorProfileStatus.PENDING,
          },
          data: {
            verificationStatus: VendorProfileStatus.NEEDS_INFO,
            verificationNote: dto.reviewNote!.trim(),
          },
        });
        if (profileChanged.count !== 1) {
          throw new BadRequestException(
            'Vendor profile changed while its document was being reviewed; try again',
          );
        }

        await tx.vendorVerificationHistory.create({
          data: {
            vendorProfileId: document.vendorProfileId,
            previousStatus: VendorProfileStatus.PENDING,
            newStatus: VendorProfileStatus.NEEDS_INFO,
            note: dto.reviewNote!.trim(),
            changedById: reviewerId,
          },
        });
        await this.notifyProfileOwner(
          tx,
          document.vendorProfile.userId,
          document.vendorProfileId,
          {
            status: VendorProfileStatus.NEEDS_INFO,
            note: dto.reviewNote,
          },
        );
      }

      return tx.vendorDocument.findUnique({
        where: { id: documentId },
        select: DOCUMENT_SELECT,
      });
    });
  }

  async getAdminDocument(documentId: string) {
    const document = await this.prisma.vendorDocument.findUnique({
      where: { id: documentId },
      select: { filePath: true, mimeType: true, originalName: true },
    });
    if (!document) {
      throw new NotFoundException('Vendor document not found');
    }

    return {
      content: await this.documentStorage.read(document.filePath),
      mimeType: document.mimeType,
      originalName: document.originalName,
    };
  }

  private validateProfileForSubmission(profile: {
    businessName: string | null;
    businessType: VendorBusinessType | null;
    categories: Prisma.JsonValue | null;
    contactPhone: string | null;
    address: string | null;
    districtId: string | null;
    latitude: number | null;
    longitude: number | null;
  }) {
    const requiredFields: [string, unknown][] = [
      ['businessName', profile.businessName],
      ['businessType', profile.businessType],
      ['categories', profile.categories],
      ['contactPhone', profile.contactPhone],
      ['address', profile.address],
      ['districtId', profile.districtId],
      ['latitude', profile.latitude],
      ['longitude', profile.longitude],
    ];
    const missingFields = requiredFields
      .filter(
        ([, value]) =>
          value === null ||
          value === undefined ||
          (typeof value === 'string' && value.trim() === ''),
      )
      .map(([field]) => field);

    if (missingFields.length > 0) {
      throw new BadRequestException({
        message:
          'Complete the required vendor profile fields before submitting',
        errors: { fields: missingFields },
      });
    }

    if (!Array.isArray(profile.categories) || profile.categories.length === 0) {
      throw new BadRequestException('Select at least one business category');
    }
  }

  private ensureDocumentsCanChange(status: VendorProfileStatus) {
    if (
      status === VendorProfileStatus.PENDING ||
      status === VendorProfileStatus.APPROVED
    ) {
      throw new ForbiddenException(
        'Documents cannot be changed while the profile is pending or approved',
      );
    }
  }

  private async notifyAdminsOfSubmission(
    tx: Prisma.TransactionClient,
    profileId: string,
  ) {
    const admins = await tx.userRole.findMany({
      where: { role: { name: 'ADMIN' } },
      select: { userId: true },
    });
    const recipientIds = [...new Set(admins.map(({ userId }) => userId))];
    if (recipientIds.length === 0) {
      return;
    }

    await tx.notification.create({
      data: {
        type: 'VENDOR_VERIFICATION_SUBMITTED',
        title: 'Vendor profile submitted',
        body: 'A vendor profile is ready for verification.',
        data: { profileId },
        recipients: { create: recipientIds.map((userId) => ({ userId })) },
      },
    });
  }

  private async notifyProfileOwner(
    tx: Prisma.TransactionClient,
    userId: string,
    profileId: string,
    decision: Pick<ReviewVendorProfileDto, 'status' | 'note'>,
  ) {
    const messages = {
      [VendorProfileStatus.APPROVED]: {
        type: 'VENDOR_PROFILE_APPROVED',
        title: 'Vendor profile approved',
        body: 'Your vendor profile has been approved.',
      },
      [VendorProfileStatus.NEEDS_INFO]: {
        type: 'VENDOR_PROFILE_NEEDS_INFO',
        title: 'More information required',
        body: 'Update your vendor profile or documents to continue verification.',
      },
      [VendorProfileStatus.REJECTED]: {
        type: 'VENDOR_PROFILE_REJECTED',
        title: 'Vendor profile rejected',
        body: 'Your vendor profile was not approved.',
      },
    } as const;
    const message = messages[decision.status];

    await tx.notification.create({
      data: {
        ...message,
        data: { profileId, status: decision.status, note: decision.note },
        recipients: { create: [{ userId }] },
      },
    });
  }

  private async ensureEmailVerified(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { is_verified: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }
    if (!user.is_verified) {
      throw new ForbiddenException(
        'Verify your email before creating a vendor profile',
      );
    }
  }
}
