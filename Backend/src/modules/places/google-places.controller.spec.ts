import {
  INestApplication,
  NotFoundException,
  ValidationPipe,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { PrismaService } from 'src/database/prisma/prisma.service';
import { RedisService } from 'src/redis/redis.service';
import { DestinationsService } from '../destinations/destinations.service';
import { PlacesModule } from './places.module';

describe('GooglePlacesController', () => {
  let app: INestApplication;
  const place = {
    id: 'destination-id',
    placeId: 'place_001',
    name: 'Mirissa Beach',
    district: { name: 'Matara', province: 'Southern' },
    categories: [{ category: { name: 'Nature' } }],
    description: 'A beach',
    rating: 4.7,
    reviewCount: 125,
    latitude: 5.9483,
    longitude: 80.4716,
    address: 'Mirissa, Sri Lanka',
    images: [{ url: 'https://example.com/mirissa.jpg' }],
  };
  const destinationsService = {
    searchDestinations: jest.fn().mockResolvedValue({
      total: 1,
      page: 1,
      limit: 10,
      data: [place],
    }),
    findByIdOrPlaceId: jest.fn().mockResolvedValue(place),
  };
  const expectedPlace = {
    place_id: 'place_001',
    name: 'Mirissa Beach',
    district: 'Matara',
    province: 'Southern',
    categories: ['Nature'],
    description: 'A beach',
    rating: 4.7,
    reviewCount: 125,
    latitude: 5.9483,
    longitude: 80.4716,
    address: 'Mirissa, Sri Lanka',
    images: ['https://example.com/mirissa.jpg'],
  };

  beforeEach(async () => {
    destinationsService.searchDestinations.mockResolvedValue({
      total: 1,
      page: 1,
      limit: 10,
      data: [place],
    });
    destinationsService.findByIdOrPlaceId.mockResolvedValue(place);

    const module: TestingModule = await Test.createTestingModule({
      imports: [PlacesModule],
    })
      .overrideProvider(PrismaService)
      .useValue({})
      .overrideProvider(RedisService)
      .useValue({})
      .overrideProvider(DestinationsService)
      .useValue(destinationsService)
      .compile();

    app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterEach(async () => {
    await app.close();
    jest.clearAllMocks();
  });

  it('lists places with pagination and filters', async () => {
    await request(app.getHttpServer())
      .get('/places?district=Matara&page=2&limit=5')
      .expect(200)
      .expect({
        total: 1,
        page: 1,
        limit: 10,
        data: [expectedPlace],
      });

    expect(destinationsService.searchDestinations).toHaveBeenCalledWith({
      district: 'Matara',
      page: 2,
      limit: 5,
    });
  });

  it('searches places and preserves its array response', async () => {
    await request(app.getHttpServer())
      .get(
        '/places/search?q=Mirissa&categoryID=2e3b2a1c-4d5e-678f-9012-3456789abcde&page=2&limit=5',
      )
      .expect(200)
      .expect([expectedPlace]);

    expect(destinationsService.searchDestinations).toHaveBeenCalledWith({
      q: 'Mirissa',
      categoryID: '2e3b2a1c-4d5e-678f-9012-3456789abcde',
      page: 2,
      limit: 5,
    });
  });

  it('retrieves places by database or external ID and returns 404 for missing IDs', async () => {
    await request(app.getHttpServer())
      .get('/places/place_001')
      .expect(200)
      .expect(expectedPlace);

    destinationsService.findByIdOrPlaceId.mockRejectedValue(
      new NotFoundException('Destination not found'),
    );
    await request(app.getHttpServer())
      .get('/places/missing')
      .expect(404);
  });

  it('rejects invalid pagination query values', async () => {
    await request(app.getHttpServer())
      .get('/places?limit=0')
      .expect(400);
  });
});
