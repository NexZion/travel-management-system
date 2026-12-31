import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { PrismaService } from 'src/database/prisma/prisma.service';
import { DestinationsService } from '../destinations/destinations.service';
import { GetDestinationsDto } from '../destinations/dto/get-destinations.dto';

interface PlaceRecord {
  id: string;
  placeId: string | null;
  name: string;
  district: { name: string; province: string };
  categories: { category: { name: string } }[];
  description: string | null;
  rating: number | null;
  reviewCount: number | null;
  latitude: number;
  longitude: number;
  address: string | null;
  images: { url: string }[];
}

@Injectable()
export class GooglePlacesService {

  constructor(
    private readonly prisma: PrismaService,
    private readonly destinationsService: DestinationsService,
  ) {}

  private loadMockData() {
    const filePath = path.join(
      process.cwd(),
      'src/common/mock/google-places.mock.json',
    );

    const rawData = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(rawData);
  }

  async listPlaces(filters: GetDestinationsDto) {
    const result =
      await this.destinationsService.searchDestinations(filters);

    return {
      ...result,
      data: result.data.map((place) => this.toPlaceResponse(place)),
    };
  }

  async searchPlaces(filters: GetDestinationsDto) {
    const result =
      await this.destinationsService.searchDestinations(filters);

    return result.data.map((place) => this.toPlaceResponse(place));
  }

  async getPlaceById(id: string) {
    const place =
      await this.destinationsService.findByIdOrPlaceId(id);

    return this.toPlaceResponse(place);
  }

  private toPlaceResponse(place: PlaceRecord) {
    return {
      place_id: place.placeId ?? place.id,
      name: place.name,
      district: place.district.name,
      province: place.district.province,
      categories: place.categories.map(({ category }) => category.name),
      description: place.description,
      rating: place.rating,
      reviewCount: place.reviewCount,
      latitude: place.latitude,
      longitude: place.longitude,
      address: place.address,
      images: place.images.map(({ url }) => url),
    };
  }

  async importPlaces() {
    const places = this.loadMockData();

    for (const place of places) {
      const existing = await this.prisma.destination.findUnique({
        where: {
          placeId: place.place_id,
        },
      });

      if (existing) continue;

      const destination =
        await this.prisma.destination.create({
          data: {
            name: place.name,
            slug: place.name
              .toLowerCase()
              .replace(/\s+/g, '-'),

            district: {
              connectOrCreate: {
                where: {
                  slug: place.district
                    .toLowerCase()
                    .replace(/\s+/g, '-'),
                },
                create: {
                  name: place.district,
                  slug: place.district
                    .toLowerCase()
                    .replace(/\s+/g, '-'),
                  province: place.province,
                },
              },
            },
            description: place.description,

            latitude: place.latitude,
            longitude: place.longitude,

            placeId: place.place_id,
            address: place.address,

            rating: place.rating,
            reviewCount: place.reviewCount,

            source: 'google_places',
          },
        });

        if (place.categories) {

      for (const categoryName of place.categories) {

        const category =
          await this.prisma.destinationCategory.findFirst({
            where: {
              name: categoryName,
            },
          });

        if (!category) continue;

        await this.prisma.destinationCategoryMapping.upsert({
          where: {
            destinationId_categoryId: {
              destinationId: destination.id,
              categoryId: category.id,
            },
          },

          update: {},

          create: {
            destinationId: destination.id,
            categoryId: category.id,
          },
        });
      }
    }

        

      for (const image of place.images) {
        await this.prisma.destinationImage.create({
          data: {
            destinationId: destination.id,
            url: image,
          },
        });
      }
    }

    return {
      message: 'Import completed',
    };
  }
}