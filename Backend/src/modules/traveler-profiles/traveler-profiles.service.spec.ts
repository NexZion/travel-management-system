import { BadRequestException, NotFoundException } from '@nestjs/common';
import { TravelerProfilesService } from './traveler-profiles.service';

describe('TravelerProfilesService', () => {
  let service: TravelerProfilesService;
  let prisma: {
    user: { findUnique: jest.Mock; update: jest.Mock };
    travelerProfile: { upsert: jest.Mock };
  };

  const baseUser = {
    id: 'user-1',
    full_name: 'Amaya Perera',
    email: 'amaya@example.com',
    phone: '+94771234567',
    avatar: null,
    travelerProfile: null,
  };

  beforeEach(() => {
    prisma = {
      user: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      travelerProfile: {
        upsert: jest.fn(),
      },
    };
    service = new TravelerProfilesService(prisma as any);
  });

  it('returns merged profile with completeness when profile does not exist yet', async () => {
    prisma.user.findUnique.mockResolvedValue(baseUser);

    const result = await service.getMyProfile('user-1');

    expect(result.userId).toBe('user-1');
    expect(result.fullName).toBe('Amaya Perera');
    expect(result.onboardingCompleted).toBe(false);
    expect(result.interests).toEqual([]);
    expect(result.profileCompleteness.percentage).toBeGreaterThan(0);
    expect(result.profileCompleteness.missingFields).toContain('interests');
  });

  it('completes onboarding even when user skips without an existing profile row', async () => {
    const completedAt = new Date('2026-12-31T10:00:00Z');
    prisma.user.findUnique
      .mockResolvedValueOnce({ id: 'user-1' })
      .mockResolvedValueOnce({
        ...baseUser,
        travelerProfile: {
          id: 'prof-1',
          userId: 'user-1',
          bio: null,
          homeCity: null,
          phone: null,
          travelStyles: [],
          interests: [],
          languages: [],
          dietaryPreferences: [],
          emergencyContactName: null,
          emergencyContactPhone: null,
          onboardingCompletedAt: completedAt,
          createdAt: completedAt,
          updatedAt: completedAt,
        },
      });
    prisma.travelerProfile.upsert.mockResolvedValue({});

    const result = await service.completeOnboarding('user-1');

    expect(prisma.travelerProfile.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId: 'user-1' },
        create: expect.objectContaining({
          userId: 'user-1',
          interests: [],
          travelStyles: [],
          languages: [],
          dietaryPreferences: [],
        }),
      }),
    );
    expect(result.onboardingCompleted).toBe(true);
    expect(result.onboardingCompletedAt).toEqual(completedAt);
  });

  it('rejects non-jpg/png profile photo data URLs', async () => {
    await expect(
      service.updateMyProfile('user-1', {
        avatar: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects profile photos larger than 2 MB', async () => {
    const oversized = Buffer.alloc(2 * 1024 * 1024 + 10).toString('base64');

    await expect(
      service.updateMyProfile('user-1', {
        avatar: `data:image/png;base64,${oversized}`,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('updates user fullName and traveler profile fields', async () => {
    prisma.user.findUnique
      .mockResolvedValueOnce({ id: 'user-1' })
      .mockResolvedValueOnce({
        ...baseUser,
        full_name: 'Amaya Silva',
        travelerProfile: {
          id: 'prof-1',
          userId: 'user-1',
          bio: 'Love hiking in Ella',
          homeCity: 'Colombo',
          phone: '+94771234567',
          travelStyles: ['adventure'],
          interests: ['hiking', 'beaches'],
          languages: ['English', 'Sinhala'],
          dietaryPreferences: ['vegetarian'],
          emergencyContactName: 'Kamal Silva',
          emergencyContactPhone: '+94779876543',
          onboardingCompletedAt: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      });
    prisma.user.update.mockResolvedValue({});
    prisma.travelerProfile.upsert.mockResolvedValue({});

    const result = await service.updateMyProfile('user-1', {
      fullName: 'Amaya Silva',
      bio: 'Love hiking in Ella',
      homeCity: 'Colombo',
      interests: ['hiking', 'beaches'],
      travelStyles: ['adventure'],
    });

    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      data: { full_name: 'Amaya Silva' },
    });
    expect(result.fullName).toBe('Amaya Silva');
    expect(result.interests).toEqual(['hiking', 'beaches']);
  });

  it('never exposes email, phone, or emergency contacts in public traveler summary', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 'user-1',
      full_name: 'Amaya Perera',
      avatar: 'https://example.com/a.jpg',
      travelerProfile: {
        bio: 'Traveler',
        homeCity: 'Kandy',
        travelStyles: ['culture'],
        interests: ['heritage'],
        languages: ['English'],
      },
    });

    const summary = await service.getPublicTravelerSummary('user-1');

    expect(summary.firstName).toBe('Amaya');
    expect((summary as any).email).toBeUndefined();
    expect((summary as any).phone).toBeUndefined();
    expect((summary as any).emergencyContactName).toBeUndefined();
    expect((summary as any).emergencyContactPhone).toBeUndefined();
  });

  it('throws NotFoundException when user does not exist', async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(service.getMyProfile('missing-user')).rejects.toThrow(
      NotFoundException,
    );
  });
});
