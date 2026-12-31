import { Test, TestingModule } from '@nestjs/testing';
import { DestinationsService } from './destinations.service.ts';
import { PrismaService } from '../../database/prisma/prisma.service.ts';
import { RedisService } from '../../redis/redis.service.ts';
import { NotFoundException } from '@nestjs/common';

describe('DestinationsService', () => {
  let service: DestinationsService;
  let prisma: {
    destination: {
      findMany: jest.Mock;
      findFirst: jest.Mock;
    };
  };
  let redisClient: { get: jest.Mock; set: jest.Mock };

  beforeEach(async () => {
    prisma = {
      destination: {
        findMany: jest.fn().mockResolvedValue([]),
        findFirst: jest.fn(),
      },
    };
    redisClient = {
      get: jest.fn().mockResolvedValue(null),
      set: jest.fn().mockResolvedValue('OK'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DestinationsService,
        { provide: PrismaService, useValue: prisma },
        {
          provide: RedisService,
          useValue: { getClient: () => redisClient },
        },
      ],
    }).compile();

    service = module.get<DestinationsService>(DestinationsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('filters destinations through the destination-category mapping', async () => {
    const categoryID = '2e3b2a1c-4d5e-678f-9012-3456789abcde';

    await service.findAll({ categoryID });

    expect(prisma.destination.findMany).toHaveBeenCalledWith({
      where: {
        isActive: true,
        categories: {
          some: {
            categoryId: categoryID,
          },
        },
      },
      orderBy: { name: 'asc' },
    });
  });

  it('applies search filters through the existing catalog relations', async () => {
    const filters = {
      q: 'Ella',
      province: 'Uva',
      district: 'Badulla',
      categoryID: '2e3b2a1c-4d5e-678f-9012-3456789abcde',
      minRating: 3.5,
      page: 2,
      limit: 5,
    };

    await service.searchDestinations(filters);

    expect(prisma.destination.findMany).toHaveBeenCalledWith({
      where: {
        isActive: true,
        district: {
          name: 'Badulla',
          province: 'Uva',
        },
        rating: { gte: 3.5 },
        categories: {
          some: {
            categoryId: filters.categoryID,
          },
        },
      },
      include: {
        district: true,
        categories: { include: { category: true } },
        images: true,
      },
    });
  });

  it('does not exclude unrated places when no minimum rating is requested', async () => {
    await service.searchDestinations({});

    expect(prisma.destination.findMany).toHaveBeenCalledWith({
      where: { isActive: true },
      include: {
        district: true,
        categories: { include: { category: true } },
        images: true,
      },
    });
  });

  it('finds a place by database ID or external place ID with catalog relations', async () => {
    const place = { id: 'database-id', placeId: 'place_001' };
    prisma.destination.findFirst.mockResolvedValue(place);

    await expect(
      service.findByIdOrPlaceId('place_001'),
    ).resolves.toEqual(place);
    expect(prisma.destination.findFirst).toHaveBeenCalledWith({
      where: {
        OR: [{ id: 'place_001' }, { placeId: 'place_001' }],
      },
      include: {
        district: true,
        categories: { include: { category: true } },
        images: true,
      },
    });
  });

  it('throws NotFoundException when a place ID does not match', async () => {
    prisma.destination.findFirst.mockResolvedValue(null);

    await expect(
      service.findByIdOrPlaceId('missing-place'),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('propagates database errors during place lookup', async () => {
    prisma.destination.findFirst.mockRejectedValue(
      new Error('Database unavailable'),
    );

    await expect(
      service.findByIdOrPlaceId('place_001'),
    ).rejects.toThrow('Database unavailable');
  });
});
