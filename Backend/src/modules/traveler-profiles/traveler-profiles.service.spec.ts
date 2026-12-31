import { NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/database/prisma/prisma.service';
import { EmergencyContactDto } from './dto/emergency-contact.dto';
import { TravelerProfilesService } from './traveler-profiles.service';

describe('TravelerProfilesService emergency contacts', () => {
  const contact = {
    emergencyContactName: 'Alex Traveler',
    emergencyContactPhone: '+94771234567',
  };
  let service: TravelerProfilesService;
  let prisma: {
    user: { findUnique: jest.Mock };
    travelerProfile: {
      findUnique: jest.Mock;
      upsert: jest.Mock;
      update: jest.Mock;
    };
  };

  beforeEach(() => {
    prisma = {
      user: {
        findUnique: jest.fn().mockResolvedValue({ id: 'user-id' }),
      },
      travelerProfile: {
        findUnique: jest.fn().mockResolvedValue(contact),
        upsert: jest.fn().mockResolvedValue(contact),
        update: jest.fn().mockResolvedValue({
          emergencyContactName: null,
          emergencyContactPhone: null,
        }),
      },
    };
    service = new TravelerProfilesService(
      prisma as unknown as PrismaService,
    );
  });

  it('gets the authenticated user emergency contact', async () => {
    await expect(service.getEmergencyContact('user-id')).resolves.toEqual(
      contact,
    );
    expect(prisma.travelerProfile.findUnique).toHaveBeenCalledWith({
      where: { userId: 'user-id' },
      select: {
        emergencyContactName: true,
        emergencyContactPhone: true,
      },
    });
  });

  it('returns not found when the contact is missing', async () => {
    prisma.travelerProfile.findUnique.mockResolvedValue(null);

    await expect(
      service.getEmergencyContact('user-id'),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('creates or updates only the authenticated user contact', async () => {
    const dto: EmergencyContactDto = {
      emergencyContactName: 'Alex Traveler',
      emergencyContactPhone: '+94771234567',
    };

    await expect(
      service.upsertEmergencyContact('user-id', dto),
    ).resolves.toEqual(contact);
    expect(prisma.travelerProfile.upsert).toHaveBeenCalledWith({
      where: { userId: 'user-id' },
      create: { userId: 'user-id', ...dto },
      update: dto,
      select: {
        emergencyContactName: true,
        emergencyContactPhone: true,
      },
    });
  });

  it('returns not found if the authenticated user no longer exists', async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(
      service.upsertEmergencyContact('missing-user', contact),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(prisma.travelerProfile.upsert).not.toHaveBeenCalled();
  });

  it('clears both contact fields for the authenticated user', async () => {
    await expect(service.clearEmergencyContact('user-id')).resolves.toEqual({
      emergencyContactName: null,
      emergencyContactPhone: null,
    });
    expect(prisma.travelerProfile.update).toHaveBeenCalledWith({
      where: { userId: 'user-id' },
      data: {
        emergencyContactName: null,
        emergencyContactPhone: null,
      },
      select: {
        emergencyContactName: true,
        emergencyContactPhone: true,
      },
    });
  });

  it('returns not found when there is no contact to clear', async () => {
    prisma.travelerProfile.findUnique.mockResolvedValue({
      emergencyContactName: null,
      emergencyContactPhone: null,
    });

    await expect(
      service.clearEmergencyContact('user-id'),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(prisma.travelerProfile.update).not.toHaveBeenCalled();
  });
});
