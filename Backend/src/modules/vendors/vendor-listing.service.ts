import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  Prisma,
  VendorListingCategory,
  VendorListingStatus,
  VendorProfileStatus,
} from '@prisma/client';
import { PrismaService } from '../../database/prisma/prisma.service';
import { CreateVendorListingDto } from './dto/create-vendor-listing.dto';
import { UpdateVendorListingDto } from './dto/update-vendor-listing.dto';

type AttributeField =
  | 'text'
  | 'positiveInteger'
  | 'nonNegativeInteger'
  | 'textList';

const ATTRIBUTE_FIELDS: Record<
  VendorListingCategory,
  Record<string, AttributeField>
> = {
  ACCOMMODATION: {
    propertyType: 'text',
    maxGuests: 'positiveInteger',
    bedrooms: 'positiveInteger',
    bathrooms: 'positiveInteger',
  },
  RESTAURANT: {
    cuisineType: 'text',
    seatingCapacity: 'positiveInteger',
    dietaryOptions: 'textList',
  },
  TRANSPORT: {
    vehicleType: 'text',
    passengerCapacity: 'positiveInteger',
    luggageCapacity: 'nonNegativeInteger',
  },
  ACTIVITY: {
    activityType: 'text',
    durationMinutes: 'positiveInteger',
    maxParticipants: 'positiveInteger',
  },
  GUIDE: {
    languages: 'textList',
    specialties: 'textList',
    yearsExperience: 'nonNegativeInteger',
  },
};

const REQUIRED_ATTRIBUTES: Record<VendorListingCategory, string[]> = {
  ACCOMMODATION: ['propertyType', 'maxGuests'],
  RESTAURANT: ['cuisineType'],
  TRANSPORT: ['vehicleType', 'passengerCapacity'],
  ACTIVITY: ['activityType', 'durationMinutes'],
  GUIDE: ['languages', 'specialties'],
};

@Injectable()
export class VendorListingService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: string) {
    const profile = await this.getProfile(userId);
    return this.prisma.vendorServiceListing.findMany({
      where: { vendorProfileId: profile.id },
      orderBy: [{ updatedAt: 'desc' }],
    });
  }

  async findOne(userId: string, listingId: string) {
    const profile = await this.getProfile(userId);
    const listing = await this.prisma.vendorServiceListing.findFirst({
      where: { id: listingId, vendorProfileId: profile.id },
    });
    if (!listing) throw new NotFoundException('Listing not found');
    return listing;
  }

  async create(userId: string, dto: CreateVendorListingDto) {
    const profile = await this.getProfile(userId);
    this.ensureCategorySelected(profile.categories, dto.category);
    const attributes = this.validateAttributes(dto.category, dto.attributes);
    const title = dto.title.trim();
    if (!title) {
      throw new BadRequestException('Listing title cannot be empty');
    }

    return this.prisma.vendorServiceListing.create({
      data: {
        vendorProfileId: profile.id,
        category: dto.category,
        title,
        description: dto.description?.trim() || null,
        attributes,
      },
    });
  }

  async update(userId: string, listingId: string, dto: UpdateVendorListingDto) {
    const listing = await this.findOne(userId, listingId);
    if (listing.status === VendorListingStatus.ARCHIVED) {
      throw new BadRequestException('Archived listings cannot be edited');
    }
    if (dto.title !== undefined && !dto.title.trim()) {
      throw new BadRequestException('Listing title cannot be empty');
    }

    const attributes =
      dto.attributes === undefined
        ? undefined
        : this.validateAttributes(listing.category, dto.attributes);

    return this.prisma.vendorServiceListing.update({
      where: { id: listing.id },
      data: {
        ...(dto.title === undefined ? {} : { title: dto.title.trim() }),
        ...(dto.description === undefined
          ? {}
          : { description: dto.description?.trim() || null }),
        ...(attributes === undefined ? {} : { attributes }),
      },
    });
  }

  async updateStatus(
    userId: string,
    listingId: string,
    status: VendorListingStatus,
  ) {
    const profile = await this.getProfile(userId);
    const listing = await this.prisma.vendorServiceListing.findFirst({
      where: { id: listingId, vendorProfileId: profile.id },
    });
    if (!listing) throw new NotFoundException('Listing not found');
    if (listing.status === VendorListingStatus.ARCHIVED) {
      throw new BadRequestException('Archived listings cannot be reactivated');
    }
    if (
      status === VendorListingStatus.DRAFT &&
      listing.status !== VendorListingStatus.DRAFT
    ) {
      throw new BadRequestException('Listings cannot be moved back to draft');
    }
    if (
      status === VendorListingStatus.PAUSED &&
      listing.status !== VendorListingStatus.ACTIVE &&
      listing.status !== VendorListingStatus.PAUSED
    ) {
      throw new BadRequestException('Only active listings can be paused');
    }
    if (
      status === VendorListingStatus.ACTIVE &&
      profile.verificationStatus !== VendorProfileStatus.APPROVED
    ) {
      throw new ForbiddenException(
        'Your vendor profile must be approved before activating listings',
      );
    }
    if (status === VendorListingStatus.ACTIVE) {
      this.ensureCategorySelected(profile.categories, listing.category);
    }

    return this.prisma.vendorServiceListing.update({
      where: { id: listing.id },
      data: { status },
    });
  }

  private async getProfile(userId: string) {
    const profile = await this.prisma.vendorProfile.findUnique({
      where: { userId },
      select: {
        id: true,
        categories: true,
        verificationStatus: true,
      },
    });
    if (!profile) {
      throw new NotFoundException('Complete vendor registration first');
    }
    return profile;
  }

  private ensureCategorySelected(
    categories: Prisma.JsonValue,
    category: VendorListingCategory,
  ) {
    const selectedCategories = Array.isArray(categories)
      ? categories.filter((value): value is string => typeof value === 'string')
      : [];
    if (!selectedCategories.includes(category.toLowerCase())) {
      throw new BadRequestException(
        'Select this service category in your vendor registration first',
      );
    }
  }

  private validateAttributes(
    category: VendorListingCategory,
    input: Record<string, unknown>,
  ): Prisma.InputJsonObject {
    const allowedFields = ATTRIBUTE_FIELDS[category];
    for (const key of Object.keys(input)) {
      if (!(key in allowedFields)) {
        throw new BadRequestException(
          `Attribute ${key} is not valid for ${category}`,
        );
      }
    }

    for (const key of REQUIRED_ATTRIBUTES[category]) {
      if (
        input[key] === undefined ||
        input[key] === null ||
        input[key] === ''
      ) {
        throw new BadRequestException(`${key} is required for ${category}`);
      }
    }

    const result: Record<string, Prisma.InputJsonValue> = {};
    for (const [key, value] of Object.entries(input)) {
      if (value === undefined || value === null || value === '') continue;
      const type = allowedFields[key];
      if (type === 'text' && typeof value !== 'string') {
        throw new BadRequestException(`${key} must be text`);
      }
      if (
        type === 'positiveInteger' &&
        (typeof value !== 'number' || !Number.isInteger(value) || value < 1)
      ) {
        throw new BadRequestException(`${key} must be a positive whole number`);
      }
      if (
        type === 'nonNegativeInteger' &&
        (typeof value !== 'number' || !Number.isInteger(value) || value < 0)
      ) {
        throw new BadRequestException(
          `${key} must be a non-negative whole number`,
        );
      }
      if (
        type === 'textList' &&
        (!Array.isArray(value) ||
          value.length === 0 ||
          value.some((item) => typeof item !== 'string' || !item.trim()))
      ) {
        throw new BadRequestException(
          `${key} must contain at least one text value`,
        );
      }
      if (type === 'text' && typeof value === 'string' && !value.trim()) {
        throw new BadRequestException(`${key} cannot be empty`);
      }
      if (typeof value === 'string') {
        result[key] = value.trim();
      } else if (typeof value === 'number') {
        result[key] = value;
      } else if (Array.isArray(value)) {
        result[key] = value
          .filter((item): item is string => typeof item === 'string')
          .map((item) => item.trim());
      } else {
        throw new BadRequestException(`${key} has an invalid value`);
      }
    }
    return result;
  }
}
