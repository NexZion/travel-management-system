import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from 'src/database/prisma/prisma.service';
import { UpdateTravelerProfileDto } from './dto/update-traveler-profile.dto';

const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_DATA_URL_PREFIXES = [
  'data:image/jpeg;base64,',
  'data:image/jpg;base64,',
  'data:image/png;base64,',
];

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string');
}

@Injectable()
export class TravelerProfilesService {
  constructor(private readonly prisma: PrismaService) {}

  private validateAvatar(avatar?: string | null) {
    if (avatar === undefined || avatar === null || avatar === '') {
      return;
    }

    if (avatar.startsWith('http://') || avatar.startsWith('https://')) {
      return;
    }

    const matchedPrefix = ALLOWED_DATA_URL_PREFIXES.find((prefix) =>
      avatar.startsWith(prefix),
    );
    if (!matchedPrefix) {
      throw new BadRequestException(
        'Profile photo must be a JPG or PNG image (max 2 MB)',
      );
    }

    const base64Data = avatar.slice(matchedPrefix.length);
    const decodedBytes = Buffer.byteLength(base64Data, 'base64');
    if (decodedBytes > MAX_AVATAR_BYTES) {
      throw new BadRequestException('Profile photo must be 2 MB or smaller');
    }
  }

  private calculateCompleteness(
    user: { full_name: string; avatar: string | null },
    profile: {
      bio: string | null;
      homeCity: string | null;
      phone: string | null;
      travelStyles: unknown;
      interests: unknown;
      languages: unknown;
      dietaryPreferences: unknown;
      emergencyContactName: string | null;
      emergencyContactPhone: string | null;
    } | null,
  ) {
    const checks: Array<{ key: string; filled: boolean }> = [
      { key: 'fullName', filled: Boolean(user.full_name?.trim()) },
      { key: 'avatar', filled: Boolean(user.avatar?.trim()) },
      { key: 'bio', filled: Boolean(profile?.bio?.trim()) },
      { key: 'homeCity', filled: Boolean(profile?.homeCity?.trim()) },
      { key: 'phone', filled: Boolean(profile?.phone?.trim()) },
      {
        key: 'interests',
        filled: asStringArray(profile?.interests).length > 0,
      },
      {
        key: 'travelStyles',
        filled: asStringArray(profile?.travelStyles).length > 0,
      },
      {
        key: 'languages',
        filled: asStringArray(profile?.languages).length > 0,
      },
      {
        key: 'emergencyContact',
        filled: Boolean(
          profile?.emergencyContactName?.trim() &&
            profile?.emergencyContactPhone?.trim(),
        ),
      },
    ];

    const completedFields = checks
      .filter((item) => item.filled)
      .map((item) => item.key);
    const missingFields = checks
      .filter((item) => !item.filled)
      .map((item) => item.key);
    const percentage = Math.round((completedFields.length / checks.length) * 100);

    return {
      percentage,
      completedFields,
      missingFields,
    };
  }

  private buildProfileResponse(
    user: {
      id: string;
      full_name: string;
      email: string;
      phone: string;
      avatar: string | null;
    },
    profile: {
      id: string;
      userId: string;
      bio: string | null;
      homeCity: string | null;
      phone: string | null;
      travelStyles: unknown;
      interests: unknown;
      languages: unknown;
      dietaryPreferences: unknown;
      emergencyContactName: string | null;
      emergencyContactPhone: string | null;
      onboardingCompletedAt: Date | null;
      createdAt: Date;
      updatedAt: Date;
    } | null,
  ) {
    const completeness = this.calculateCompleteness(user, profile);

    return {
      id: profile?.id ?? null,
      userId: user.id,
      fullName: user.full_name,
      email: user.email,
      avatar: user.avatar,
      bio: profile?.bio ?? '',
      homeCity: profile?.homeCity ?? '',
      phone: profile?.phone ?? user.phone ?? '',
      travelStyles: asStringArray(profile?.travelStyles),
      interests: asStringArray(profile?.interests),
      languages: asStringArray(profile?.languages),
      dietaryPreferences: asStringArray(profile?.dietaryPreferences),
      emergencyContactName: profile?.emergencyContactName ?? '',
      emergencyContactPhone: profile?.emergencyContactPhone ?? '',
      onboardingCompleted: Boolean(profile?.onboardingCompletedAt),
      onboardingCompletedAt: profile?.onboardingCompletedAt ?? null,
      profileCompleteness: completeness,
    };
  }

  async getMyProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        full_name: true,
        email: true,
        phone: true,
        avatar: true,
        travelerProfile: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.buildProfileResponse(user, user.travelerProfile);
  }

  async updateMyProfile(userId: string, dto: UpdateTravelerProfileDto) {
    this.validateAvatar(dto.avatar);

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { fullName, avatar, ...profileFields } = dto;

    const userUpdateData: { full_name?: string; avatar?: string | null } = {};
    if (fullName !== undefined) {
      userUpdateData.full_name = fullName.trim();
    }
    if (avatar !== undefined) {
      userUpdateData.avatar = avatar === '' ? null : avatar;
    }

    if (Object.keys(userUpdateData).length > 0) {
      await this.prisma.user.update({
        where: { id: userId },
        data: userUpdateData,
      });
    }

    await this.prisma.travelerProfile.upsert({
      where: { userId },
      create: {
        userId,
        ...profileFields,
      },
      update: {
        ...profileFields,
      },
    });

    return this.getMyProfile(userId);
  }

  async completeOnboarding(userId: string, dto?: UpdateTravelerProfileDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const profileData: {
      interests?: string[];
      travelStyles?: string[];
      languages?: string[];
      dietaryPreferences?: string[];
      onboardingCompletedAt: Date;
    } = {
      onboardingCompletedAt: new Date(),
    };

    if (dto?.interests !== undefined) {
      profileData.interests = dto.interests;
    }
    if (dto?.travelStyles !== undefined) {
      profileData.travelStyles = dto.travelStyles;
    }
    if (dto?.languages !== undefined) {
      profileData.languages = dto.languages;
    }
    if (dto?.dietaryPreferences !== undefined) {
      profileData.dietaryPreferences = dto.dietaryPreferences;
    }

    await this.prisma.travelerProfile.upsert({
      where: { userId },
      create: {
        userId,
        interests: dto?.interests ?? [],
        travelStyles: dto?.travelStyles ?? [],
        languages: dto?.languages ?? [],
        dietaryPreferences: dto?.dietaryPreferences ?? [],
        onboardingCompletedAt: profileData.onboardingCompletedAt,
      },
      update: profileData,
    });

    return this.getMyProfile(userId);
  }

  /**
   * Public-safe traveler summary (used by Join Requests / Group Members).
   * Never exposes email, phone, or emergency contact details.
   */
  async getPublicTravelerSummary(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        full_name: true,
        avatar: true,
        travelerProfile: {
          select: {
            bio: true,
            homeCity: true,
            travelStyles: true,
            interests: true,
            languages: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const firstName = user.full_name.trim().split(/\s+/)[0] || user.full_name;

    return {
      userId: user.id,
      firstName,
      avatar: user.avatar,
      bio: user.travelerProfile?.bio ?? '',
      homeCity: user.travelerProfile?.homeCity ?? '',
      travelStyles: asStringArray(user.travelerProfile?.travelStyles),
      interests: asStringArray(user.travelerProfile?.interests),
      languages: asStringArray(user.travelerProfile?.languages),
    };
  }
}
