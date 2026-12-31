
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from 'src/database/prisma/prisma.service';
import { UpdateTravelerProfileDto } from './dto/update-traveler-profile.dto';
import { EmergencyContactDto } from './dto/emergency-contact.dto';

@Injectable()
export class TravelerProfilesService {
  constructor(private readonly prisma: PrismaService) {}

  async getMyProfile(userId: string) {
    return this.prisma.travelerProfile.findUnique({
      where: { userId },
    });
  }

  async getEmergencyContact(userId: string) {
    const profile = await this.prisma.travelerProfile.findUnique({
      where: { userId },
      select: {
        emergencyContactName: true,
        emergencyContactPhone: true,
      },
    });

    if (
      !profile?.emergencyContactName ||
      !profile.emergencyContactPhone
    ) {
      throw new NotFoundException('Emergency contact not found');
    }

    return profile;
  }

  async upsertEmergencyContact(
    userId: string,
    dto: EmergencyContactDto,
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.prisma.travelerProfile.upsert({
      where: { userId },
      create: {
        userId,
        emergencyContactName: dto.emergencyContactName,
        emergencyContactPhone: dto.emergencyContactPhone,
      },
      update: {
        emergencyContactName: dto.emergencyContactName,
        emergencyContactPhone: dto.emergencyContactPhone,
      },
      select: {
        emergencyContactName: true,
        emergencyContactPhone: true,
      },
    });
  }

  async clearEmergencyContact(userId: string) {
    const profile = await this.prisma.travelerProfile.findUnique({
      where: { userId },
      select: {
        emergencyContactName: true,
        emergencyContactPhone: true,
      },
    });

    if (
      !profile?.emergencyContactName &&
      !profile?.emergencyContactPhone
    ) {
      throw new NotFoundException('Emergency contact not found');
    }

    return this.prisma.travelerProfile.update({
      where: { userId },
      data: {
        emergencyContactName: null,
        emergencyContactPhone: null,
      },
      select: {
        emergencyContactName: true,
        emergencyContactPhone: true,
      },
    });
  }

  async updateMyProfile(
    userId: string,
    dto: UpdateTravelerProfileDto,
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.prisma.travelerProfile.upsert({
      where: { userId },

      create: {
        userId,
        ...dto,
      },

      update: {
        ...dto,
      },
    });
  }

  async completeOnboarding(userId: string) {
    const profile = await this.prisma.travelerProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      throw new NotFoundException(
        'Create your traveler profile before completing onboarding',
      );
    }

    return this.prisma.travelerProfile.update({
      where: { userId },
      data: {
        onboardingCompletedAt: new Date(),
      },
    });
  }
}
