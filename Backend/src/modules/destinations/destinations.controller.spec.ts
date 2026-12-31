import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { PrismaService } from '../../database/prisma/prisma.service.ts';
import { RedisService } from '../../redis/redis.service.ts';
import { DestinationsModule } from './destinations.module.ts';

describe('DestinationsController', () => {
  let app: INestApplication;
  const destination = { id: 'destination-id', name: 'Test destination' };
  const prisma = {
    destination: {
      findMany: jest.fn().mockResolvedValue([]),
      findUnique: jest.fn().mockResolvedValue(destination),
    },
  };
  const redisClient = {
    get: jest.fn().mockResolvedValue(null),
    set: jest.fn().mockResolvedValue('OK'),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [DestinationsModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prisma)
      .overrideProvider(RedisService)
      .useValue({ getClient: () => redisClient })
      .compile();

    app = module.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
    jest.clearAllMocks();
  });

  it('serves the existing destination endpoints from DestinationsModule', async () => {
    await request(app.getHttpServer())
      .get('/destinations')
      .expect(200)
      .expect([]);

    await request(app.getHttpServer())
      .get('/destinations/search')
      .expect(200)
      .expect({ total: 0, page: 1, limit: 10, data: [] });

    await request(app.getHttpServer())
      .get('/destinations/nearby?lat=6.9&lng=79.8&radius=1000')
      .expect(200)
      .expect([]);

    await request(app.getHttpServer())
      .get('/destinations/destination-id')
      .expect(200)
      .expect(destination);
  });
});
