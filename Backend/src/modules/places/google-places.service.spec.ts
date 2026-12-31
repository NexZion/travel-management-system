import { NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/database/prisma/prisma.service';
import { DestinationsService } from '../destinations/destinations.service';
import { GooglePlacesService } from './google-places.service';

describe('GooglePlacesService', () => {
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
  let service: GooglePlacesService;
  let destinationsService: {
    searchDestinations: jest.Mock;
    findByIdOrPlaceId: jest.Mock;
  };

  beforeEach(() => {
    destinationsService = {
      searchDestinations: jest.fn().mockResolvedValue({
        total: 1,
        page: 1,
        limit: 10,
        data: [place],
      }),
      findByIdOrPlaceId: jest.fn().mockResolvedValue(place),
    };
    service = new GooglePlacesService(
      {} as PrismaService,
      destinationsService as unknown as DestinationsService,
    );
  });

  it('lists database places using the existing paginated catalog search', async () => {
    const filters = { district: 'Matara', page: 2, limit: 5 };

    await expect(service.listPlaces(filters)).resolves.toEqual({
      total: 1,
      page: 1,
      limit: 10,
      data: [
        {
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
        },
      ],
    });
    expect(destinationsService.searchDestinations).toHaveBeenCalledWith(
      filters,
    );
  });

  it('searches with filters and preserves the legacy array response', async () => {
    const filters = {
      q: 'Mirissa',
      categoryID: '2e3b2a1c-4d5e-678f-9012-3456789abcde',
      page: 2,
      limit: 5,
    };

    const result = await service.searchPlaces(filters);

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      place_id: 'place_001',
      name: 'Mirissa Beach',
      categories: ['Nature'],
    });
    expect(destinationsService.searchDestinations).toHaveBeenCalledWith(
      filters,
    );
  });

  it('retrieves a database place by ID', async () => {
    await expect(service.getPlaceById('place_001')).resolves.toMatchObject({
      place_id: 'place_001',
      name: 'Mirissa Beach',
    });
    expect(
      destinationsService.findByIdOrPlaceId,
    ).toHaveBeenCalledWith('place_001');
  });

  it('returns an empty array when search has no matches', async () => {
    destinationsService.searchDestinations.mockResolvedValue({
      total: 0,
      page: 1,
      limit: 10,
      data: [],
    });

    await expect(service.searchPlaces({ q: 'unknown' })).resolves.toEqual([]);
  });

  it('propagates not-found and database errors', async () => {
    destinationsService.findByIdOrPlaceId.mockRejectedValue(
      new NotFoundException('Destination not found'),
    );
    await expect(service.getPlaceById('missing')).rejects.toBeInstanceOf(
      NotFoundException,
    );

    destinationsService.searchDestinations.mockRejectedValue(
      new Error('Database unavailable'),
    );
    await expect(service.searchPlaces({ q: 'test' })).rejects.toThrow(
      'Database unavailable',
    );
  });
});
