import { ForbiddenException } from '@nestjs/common';
import {
  VendorDocumentStatus,
  VendorDocumentType,
  VendorProfileStatus,
} from '@prisma/client';
import { PrismaService } from '../../database/prisma/prisma.service';
import { VendorDocumentStorageService } from './vendor-document-storage.service';
import { VendorProfileService } from './vendor-profile.service';

describe('VendorProfileService', () => {
  let service: VendorProfileService;
  let prisma: {
    user: { findUnique: jest.Mock };
    district: { findUnique: jest.Mock };
    vendorProfile: {
      findUnique: jest.Mock;
      upsert: jest.Mock;
    };
    vendorDocument: {
      count: jest.Mock;
      create: jest.Mock;
    };
    $transaction: jest.Mock;
  };
  let transaction: {
    vendorProfile: {
      findUnique: jest.Mock;
      updateMany: jest.Mock;
    };
    vendorDocument: {
      count: jest.Mock;
      findUnique: jest.Mock;
      updateMany: jest.Mock;
    };
    vendorDocumentHistory: { create: jest.Mock };
    vendorVerificationHistory: { create: jest.Mock };
    userRole: { findMany: jest.Mock };
    notification: { create: jest.Mock };
  };
  let documentStorage: {
    store: jest.Mock;
    read: jest.Mock;
    remove: jest.Mock;
  };

  beforeEach(() => {
    transaction = {
      vendorProfile: {
        findUnique: jest.fn().mockResolvedValue(null),
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
      vendorDocument: {
        count: jest.fn().mockResolvedValue(1),
        findUnique: jest.fn(),
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
      vendorDocumentHistory: { create: jest.fn() },
      vendorVerificationHistory: { create: jest.fn() },
      userRole: { findMany: jest.fn().mockResolvedValue([]) },
      notification: { create: jest.fn() },
    };
    prisma = {
      user: { findUnique: jest.fn().mockResolvedValue({ is_verified: true }) },
      district: {
        findUnique: jest.fn().mockResolvedValue({ id: 'district-1' }),
      },
      vendorProfile: {
        findUnique: jest.fn().mockResolvedValue(null),
        upsert: jest.fn().mockResolvedValue({ id: 'profile-1' }),
      },
      vendorDocument: {
        count: jest.fn().mockResolvedValue(1),
        create: jest.fn().mockResolvedValue({ id: 'document-1' }),
      },
      $transaction: jest.fn((callback) => callback(transaction)),
    };
    documentStorage = {
      store: jest.fn().mockResolvedValue({
        filePath: 'document-key.pdf',
        mimeType: 'application/pdf',
      }),
      read: jest.fn().mockResolvedValue(Buffer.from('document')),
      remove: jest.fn(),
    };
    service = new VendorProfileService(
      prisma as unknown as PrismaService,
      documentStorage as unknown as VendorDocumentStorageService,
    );
  });

  it('creates a draft profile for the authenticated user', async () => {
    await service.updateProfile('user-1', { businessName: 'Test Stay' });

    expect(prisma.vendorProfile.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId: 'user-1' },
        create: { userId: 'user-1', businessName: 'Test Stay' },
        update: { businessName: 'Test Stay' },
      }),
    );
  });

  it('only allows contact changes while verification is pending', async () => {
    prisma.vendorProfile.findUnique.mockResolvedValue({
      verificationStatus: VendorProfileStatus.PENDING,
    });

    await expect(
      service.updateProfile('user-1', { businessName: 'Changed name' }),
    ).rejects.toBeInstanceOf(ForbiddenException);

    await service.updateProfile('user-1', { contactPhone: '+94771234567' });
    expect(prisma.vendorProfile.upsert).toHaveBeenCalledTimes(1);
  });

  it('requires a verification document before submitting', async () => {
    transaction.vendorProfile.findUnique.mockResolvedValue({
      id: 'profile-1',
      businessName: 'Test Stay',
      businessType: 'INDIVIDUAL',
      categories: ['accommodation'],
      contactPhone: '+94771234567',
      address: 'Colombo',
      districtId: 'district-1',
      latitude: 6.9271,
      longitude: 79.8612,
      verificationStatus: VendorProfileStatus.DRAFT,
    });
    transaction.vendorDocument.count.mockResolvedValue(0);

    await expect(service.submitForVerification('user-1')).rejects.toThrow(
      'Upload at least one verification document',
    );
    expect(transaction.vendorProfile.updateMany).not.toHaveBeenCalled();
  });

  it('rejects profile submissions with blank required text fields', async () => {
    transaction.vendorProfile.findUnique.mockResolvedValue({
      id: 'profile-1',
      businessName: '   ',
      businessType: 'INDIVIDUAL',
      categories: ['accommodation'],
      contactPhone: '+94771234567',
      address: 'Colombo',
      districtId: 'district-1',
      latitude: 6.9271,
      longitude: 79.8612,
      verificationStatus: VendorProfileStatus.DRAFT,
    });

    await expect(service.submitForVerification('user-1')).rejects.toMatchObject(
      {
        response: {
          errors: { fields: ['businessName'] },
        },
      },
    );
    expect(transaction.vendorProfile.updateMany).not.toHaveBeenCalled();
  });

  it('submits a complete profile with documents for verification', async () => {
    const profile = {
      id: 'profile-1',
      businessName: 'Test Stay',
      businessType: 'INDIVIDUAL',
      categories: ['accommodation'],
      contactPhone: '+94771234567',
      address: 'Colombo',
      districtId: 'district-1',
      latitude: 6.9271,
      longitude: 79.8612,
      verificationStatus: VendorProfileStatus.NEEDS_INFO,
    };
    transaction.vendorProfile.findUnique.mockResolvedValue(profile);
    transaction.vendorDocument.count
      .mockResolvedValueOnce(2)
      .mockResolvedValueOnce(0);
    transaction.userRole.findMany.mockResolvedValue([{ userId: 'admin-1' }]);

    await service.submitForVerification('user-1');

    expect(transaction.vendorDocument.count).toHaveBeenCalledWith({
      where: { vendorProfileId: 'profile-1' },
    });
    expect(transaction.vendorProfile.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          id: 'profile-1',
          verificationStatus: VendorProfileStatus.NEEDS_INFO,
        },
        data: expect.objectContaining({
          verificationStatus: VendorProfileStatus.PENDING,
        }),
      }),
    );
    expect(transaction.vendorVerificationHistory.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        vendorProfileId: 'profile-1',
        previousStatus: VendorProfileStatus.NEEDS_INFO,
        newStatus: VendorProfileStatus.PENDING,
      }),
    });
    expect(transaction.notification.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          type: 'VENDOR_VERIFICATION_SUBMITTED',
        }),
      }),
    );
  });

  it('requires rejected documents to be removed before resubmission', async () => {
    transaction.vendorProfile.findUnique.mockResolvedValue({
      id: 'profile-1',
      businessName: 'Test Stay',
      businessType: 'INDIVIDUAL',
      categories: ['accommodation'],
      contactPhone: '+94771234567',
      address: 'Colombo',
      districtId: 'district-1',
      latitude: 6.9271,
      longitude: 79.8612,
      verificationStatus: VendorProfileStatus.NEEDS_INFO,
    });
    transaction.vendorDocument.count
      .mockResolvedValueOnce(1)
      .mockResolvedValueOnce(1);

    await expect(service.submitForVerification('user-1')).rejects.toThrow(
      'Remove rejected documents before resubmitting',
    );
    expect(transaction.vendorProfile.updateMany).not.toHaveBeenCalled();
  });

  it('stores uploaded documents privately and persists their metadata', async () => {
    prisma.vendorProfile.findUnique.mockResolvedValue({
      id: 'profile-1',
      verificationStatus: VendorProfileStatus.DRAFT,
    });

    await service.uploadDocument(
      'user-1',
      VendorDocumentType.BUSINESS_REGISTRATION,
      {
        buffer: Buffer.from('%PDF-document'),
        originalname: 'C:\\fakepath\\registration.pdf',
      },
    );

    expect(documentStorage.store).toHaveBeenCalledWith(
      Buffer.from('%PDF-document'),
    );
    expect(prisma.vendorDocument.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          vendorProfileId: 'profile-1',
          type: VendorDocumentType.BUSINESS_REGISTRATION,
          filePath: 'document-key.pdf',
          originalName: 'registration.pdf',
          mimeType: 'application/pdf',
        }),
      }),
    );
  });

  it('requests profile resubmission when a verification document is rejected', async () => {
    transaction.vendorDocument.findUnique.mockResolvedValue({
      id: 'document-1',
      vendorProfileId: 'profile-1',
      status: VendorDocumentStatus.PENDING,
      vendorProfile: {
        userId: 'user-1',
        verificationStatus: VendorProfileStatus.PENDING,
      },
    });

    await service.reviewDocument('document-1', 'admin-1', {
      status: VendorDocumentStatus.REJECTED,
      reviewNote: 'Upload a clearer scan',
    });

    expect(transaction.vendorDocument.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          id: 'document-1',
          status: VendorDocumentStatus.PENDING,
        },
      }),
    );
    expect(transaction.vendorProfile.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          id: 'profile-1',
          verificationStatus: VendorProfileStatus.PENDING,
        },
        data: expect.objectContaining({
          verificationStatus: VendorProfileStatus.NEEDS_INFO,
        }),
      }),
    );
    expect(transaction.notification.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          type: 'VENDOR_PROFILE_NEEDS_INFO',
        }),
      }),
    );
  });

  it('does not approve a profile until all documents have been approved', async () => {
    transaction.vendorProfile.findUnique.mockResolvedValue({
      id: 'profile-1',
      userId: 'user-1',
      verificationStatus: VendorProfileStatus.PENDING,
    });
    transaction.vendorDocument.count
      .mockResolvedValueOnce(2)
      .mockResolvedValueOnce(1);

    await expect(
      service.reviewProfile('profile-1', 'admin-1', {
        status: VendorProfileStatus.APPROVED,
      }),
    ).rejects.toThrow('Approve all verification documents');
    expect(transaction.vendorProfile.updateMany).not.toHaveBeenCalled();
  });

  it('blocks profile edits until the account email is verified', async () => {
    prisma.user.findUnique.mockResolvedValue({ is_verified: false });

    await expect(
      service.updateProfile('user-1', { businessName: 'Test Stay' }),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(prisma.vendorProfile.upsert).not.toHaveBeenCalled();
  });
});
