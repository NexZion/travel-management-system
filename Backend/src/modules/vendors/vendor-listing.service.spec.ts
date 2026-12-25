import { BadRequestException, ForbiddenException } from '@nestjs/common';
import {
  VendorListingCategory,
  VendorListingStatus,
  VendorProfileStatus,
} from '@prisma/client';
import { PrismaService } from '../../database/prisma/prisma.service';
import { VendorListingService } from './vendor-listing.service';

describe('VendorListingService', () => {
  let service: VendorListingService;
  let prisma: {
    vendorProfile: { findUnique: jest.Mock };
    vendorServiceListing: {
      findMany: jest.Mock;
      findFirst: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
    };
  };

  beforeEach(() => {
    prisma = {
      vendorProfile: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'profile-1',
          categories: ['accommodation'],
          verificationStatus: VendorProfileStatus.DRAFT,
        }),
      },
      vendorServiceListing: {
        findMany: jest.fn().mockResolvedValue([]),
        findFirst: jest.fn(),
        create: jest.fn().mockResolvedValue({ id: 'listing-1' }),
        update: jest.fn().mockResolvedValue({ id: 'listing-1' }),
      },
    };
    service = new VendorListingService(prisma as unknown as PrismaService);
  });

  it('creates a draft listing only for a registered category', async () => {
    await service.create('user-1', {
      category: VendorListingCategory.ACCOMMODATION,
      title: 'Lakeview stay',
      description: 'Quiet lodging by the lake',
      attributes: { propertyType: 'Guesthouse', maxGuests: 4 },
    });

    expect(prisma.vendorServiceListing.create).toHaveBeenCalledWith({
      data: {
        vendorProfileId: 'profile-1',
        category: VendorListingCategory.ACCOMMODATION,
        title: 'Lakeview stay',
        description: 'Quiet lodging by the lake',
        attributes: { propertyType: 'Guesthouse', maxGuests: 4 },
      },
    });
  });

  it('rejects categories not selected in vendor registration', async () => {
    await expect(
      service.create('user-1', {
        category: VendorListingCategory.GUIDE,
        title: 'Local guide',
        attributes: { languages: ['English'], specialties: ['Wildlife'] },
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(prisma.vendorServiceListing.create).not.toHaveBeenCalled();
  });

  it('rejects category-specific fields that are invalid', async () => {
    await expect(
      service.create('user-1', {
        category: VendorListingCategory.ACCOMMODATION,
        title: 'Lakeview stay',
        attributes: {
          propertyType: 'Guesthouse',
          maxGuests: 0,
        },
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('scopes listing lookup to the authenticated vendor profile', async () => {
    prisma.vendorServiceListing.findFirst.mockResolvedValue(null);

    await expect(
      service.findOne('user-1', 'another-vendor-listing'),
    ).rejects.toThrow('Listing not found');

    expect(prisma.vendorServiceListing.findFirst).toHaveBeenCalledWith({
      where: {
        id: 'another-vendor-listing',
        vendorProfileId: 'profile-1',
      },
    });
  });

  it('requires an approved vendor profile before activating a listing', async () => {
    prisma.vendorServiceListing.findFirst.mockResolvedValue({
      id: 'listing-1',
      status: VendorListingStatus.DRAFT,
    });

    await expect(
      service.updateStatus('user-1', 'listing-1', VendorListingStatus.ACTIVE),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });
});
