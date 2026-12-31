import { Test, TestingModule } from '@nestjs/testing';
import { DestinationsService } from './destinations.service.ts';
import { PrismaService } from '../../database/prisma/prisma.service.ts';
import { RedisService } from '../../redis/redis.service.ts';

describe('DestinationsService', () => {
  let service: DestinationsService;
  let prisma: { destination: { findMany: jest.Mock } };
  let redisClient: { get: jest.Mock; set: jest.Mock };

  beforeEach(async () => {
    prisma = {
      destination: {
        findMany: jest.fn().mockResolvedValue([]),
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
});
