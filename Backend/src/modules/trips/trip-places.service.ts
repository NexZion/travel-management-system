import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/database/prisma/prisma.service';
import { AddTripPlaceDto, UpdateTripPlaceDto } from './dto/trip-places.dto';

const SOFT_WARNING_PLACES_PER_DAY = 6;

const DESTINATION_SELECT = {
  id: true,
  name: true,
  slug: true,
  description: true,
  coverImage: true,
  latitude: true,
  longitude: true,
  address: true,
  rating: true,
  reviewCount: true,
  averageVisitDurationMinutes: true,
  entryFee: true,
  openingHours: true,
  district: {
    select: {
      id: true,
      name: true,
      province: true,
    },
  },
} as const;

@Injectable()
export class TripPlacesService {
  constructor(private readonly prisma: PrismaService) {}

  private async assertTripReadAccess(tripId: string, userId: string) {
    const trip = await this.prisma.trip.findFirst({
      where: { id: tripId, deletedAt: null },
      include: {
        participants: {
          where: { userId, status: 'ACTIVE' },
          select: { id: true },
        },
      },
    });

    if (!trip) {
      throw new NotFoundException('Trip not found');
    }

    if (trip.userId !== userId && trip.participants.length === 0) {
      throw new ForbiddenException('You do not have access to this trip');
    }

    return trip;
  }

  private async assertTripOwner(tripId: string, userId: string) {
    const trip = await this.prisma.trip.findFirst({
      where: { id: tripId, deletedAt: null },
      select: { id: true, userId: true },
    });

    if (!trip) {
      throw new NotFoundException('Trip not found');
    }

    if (trip.userId !== userId) {
      throw new ForbiddenException('Only the trip owner can edit places');
    }

    return trip;
  }

  private formatPlace(row: any) {
    return {
      id: row.id,
      tripId: row.tripId,
      destinationId: row.destinationId,
      dayId: row.dayId,
      sortOrder: row.sortOrder,
      notes: row.notes ?? '',
      source: row.source,
      createdAt: row.createdAt,
      destination: row.destination
        ? {
            ...row.destination,
            entryFee:
              row.destination.entryFee !== null &&
              row.destination.entryFee !== undefined
                ? Number(row.destination.entryFee)
                : null,
          }
        : null,
    };
  }

  async getTripPlaces(tripId: string, userId: string) {
    await this.assertTripReadAccess(tripId, userId);

    const [days, places] = await Promise.all([
      this.prisma.tripDay.findMany({
        where: { tripId },
        orderBy: { dayNumber: 'asc' },
      }),
      this.prisma.tripPlace.findMany({
        where: { tripId },
        include: { destination: { select: DESTINATION_SELECT } },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      }),
    ]);

    const formattedPlaces = places.map((p) => this.formatPlace(p));
    const unassigned = formattedPlaces.filter((p) => p.dayId === null);

    const groupedDays = days.map((day) => {
      const dayPlaces = formattedPlaces.filter((p) => p.dayId === day.id);
      return {
        id: day.id,
        dayNumber: day.dayNumber,
        date: day.date,
        title: day.title || `Day ${day.dayNumber}`,
        notes: day.notes ?? '',
        places: dayPlaces,
        overloadedWarning: dayPlaces.length > SOFT_WARNING_PLACES_PER_DAY,
      };
    });

    return {
      tripId,
      days: groupedDays,
      unassigned,
      totalPlaces: formattedPlaces.length,
    };
  }

  async addTripPlace(tripId: string, userId: string, dto: AddTripPlaceDto) {
    await this.assertTripOwner(tripId, userId);

    const destination = await this.prisma.destination.findUnique({
      where: { id: dto.destinationId },
      select: { id: true },
    });
    if (!destination) {
      throw new NotFoundException('Destination not found');
    }

    const targetDayId = dto.dayId ? dto.dayId : null;

    if (targetDayId) {
      const day = await this.prisma.tripDay.findFirst({
        where: { id: targetDayId, tripId },
        select: { id: true },
      });
      if (!day) {
        throw new BadRequestException('Selected day does not belong to this trip');
      }
    }

    // Rule: same place cannot appear twice on one day (or twice in Unassigned)
    const duplicate = await this.prisma.tripPlace.findFirst({
      where: {
        tripId,
        destinationId: dto.destinationId,
        dayId: targetDayId,
      },
      select: { id: true },
    });

    if (duplicate) {
      throw new BadRequestException(
        targetDayId
          ? 'This place is already added to that day'
          : 'This place is already in your Unassigned bucket',
      );
    }

    const lastInBucket = await this.prisma.tripPlace.findFirst({
      where: { tripId, dayId: targetDayId },
      orderBy: { sortOrder: 'desc' },
      select: { sortOrder: true },
    });

    const nextSortOrder = (lastInBucket?.sortOrder ?? -1) + 1;

    const created = await this.prisma.tripPlace.create({
      data: {
        tripId,
        destinationId: dto.destinationId,
        dayId: targetDayId,
        sortOrder: nextSortOrder,
        notes: dto.notes?.trim() || null,
        source: (dto.source ?? 'MANUAL').toUpperCase(),
      },
      include: { destination: { select: DESTINATION_SELECT } },
    });

    const bucketCount = await this.prisma.tripPlace.count({
      where: { tripId, dayId: targetDayId },
    });

    return {
      place: this.formatPlace(created),
      dayPlaceCount: bucketCount,
      overloadedWarning: Boolean(
        targetDayId && bucketCount > SOFT_WARNING_PLACES_PER_DAY,
      ),
    };
  }

  async updateTripPlace(
    tripId: string,
    tripPlaceId: string,
    userId: string,
    dto: UpdateTripPlaceDto,
  ) {
    await this.assertTripOwner(tripId, userId);

    const existing = await this.prisma.tripPlace.findFirst({
      where: { id: tripPlaceId, tripId },
    });
    if (!existing) {
      throw new NotFoundException('Trip place not found');
    }

    const targetDayId =
      dto.dayId !== undefined ? (dto.dayId || null) : existing.dayId;
    const isMovingDay = targetDayId !== existing.dayId;

    if (isMovingDay && targetDayId) {
      const day = await this.prisma.tripDay.findFirst({
        where: { id: targetDayId, tripId },
        select: { id: true },
      });
      if (!day) {
        throw new BadRequestException('Selected day does not belong to this trip');
      }
    }

    if (isMovingDay) {
      const duplicate = await this.prisma.tripPlace.findFirst({
        where: {
          tripId,
          destinationId: existing.destinationId,
          dayId: targetDayId,
          id: { not: tripPlaceId },
        },
        select: { id: true },
      });
      if (duplicate) {
        throw new BadRequestException(
          targetDayId
            ? 'This place is already assigned to that day'
            : 'This place is already in your Unassigned bucket',
        );
      }
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      let nextSortOrder =
        dto.sortOrder !== undefined ? dto.sortOrder : existing.sortOrder;

      if (isMovingDay && dto.sortOrder === undefined) {
        const lastInTarget = await tx.tripPlace.findFirst({
          where: { tripId, dayId: targetDayId },
          orderBy: { sortOrder: 'desc' },
          select: { sortOrder: true },
        });
        nextSortOrder = (lastInTarget?.sortOrder ?? -1) + 1;
      }

      const saved = await tx.tripPlace.update({
        where: { id: tripPlaceId },
        data: {
          dayId: targetDayId,
          sortOrder: nextSortOrder,
          notes:
            dto.notes !== undefined
              ? dto.notes === null
                ? null
                : dto.notes.trim()
              : undefined,
        },
        include: { destination: { select: DESTINATION_SELECT } },
      });

      // Re-normalize sortOrder in target bucket if sortOrder was explicitly changed
      if (dto.sortOrder !== undefined) {
        const siblings = await tx.tripPlace.findMany({
          where: { tripId, dayId: targetDayId, id: { not: tripPlaceId } },
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
          select: { id: true },
        });
        const clampedIndex = Math.max(
          0,
          Math.min(dto.sortOrder, siblings.length),
        );
        const orderedIds = [
          ...siblings.slice(0, clampedIndex).map((s) => s.id),
          tripPlaceId,
          ...siblings.slice(clampedIndex).map((s) => s.id),
        ];
        for (let i = 0; i < orderedIds.length; i++) {
          await tx.tripPlace.update({
            where: { id: orderedIds[i] },
            data: { sortOrder: i },
          });
        }
      }

      return saved;
    });

    const bucketCount = await this.prisma.tripPlace.count({
      where: { tripId, dayId: targetDayId },
    });

    return {
      place: this.formatPlace(updated),
      dayPlaceCount: bucketCount,
      overloadedWarning: Boolean(
        targetDayId && bucketCount > SOFT_WARNING_PLACES_PER_DAY,
      ),
    };
  }

  async removeTripPlace(tripId: string, tripPlaceId: string, userId: string) {
    await this.assertTripOwner(tripId, userId);

    const existing = await this.prisma.tripPlace.findFirst({
      where: { id: tripPlaceId, tripId },
      select: { id: true, dayId: true },
    });
    if (!existing) {
      throw new NotFoundException('Trip place not found');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.tripPlace.delete({ where: { id: tripPlaceId } });
      const remaining = await tx.tripPlace.findMany({
        where: { tripId, dayId: existing.dayId },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
        select: { id: true },
      });
      for (let i = 0; i < remaining.length; i++) {
        await tx.tripPlace.update({
          where: { id: remaining[i].id },
          data: { sortOrder: i },
        });
      }
    });

    return { message: 'Place removed from trip' };
  }
}
