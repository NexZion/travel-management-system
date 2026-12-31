import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/database/prisma/prisma.service';
import {
  CreateAccommodationDto,
  CreateActivityDto,
  CreateMealDto,
  CreateTransportDto,
  UpdateAccommodationDto,
  UpdateActivityDto,
  UpdateMealDto,
  UpdateTransportDto,
} from './dto/plan-sets.dto';

const MS_PER_DAY = 1000 * 60 * 60 * 24;

function parseDateUtc(value: string | Date): Date {
  if (value instanceof Date) {
    return new Date(
      Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate()),
    );
  }
  const [y, m, d] = value.slice(0, 10).split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function toIsoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function parseTimeToDate(hhmm?: string | null): Date | null | undefined {
  if (hhmm === undefined) return undefined;
  if (hhmm === null || hhmm === '') return null;
  return new Date(`1970-01-01T${hhmm}:00.000Z`);
}

function formatTimeFromDate(d: Date | null | undefined): string | null {
  if (!d) return null;
  const iso = d.toISOString();
  return iso.slice(11, 16);
}

function timeToMinutes(hhmm: string | null): number | null {
  if (!hhmm) return null;
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

@Injectable()
export class TripPlanSetsService {
  constructor(private readonly prisma: PrismaService) {}

  private async assertReadAccess(tripId: string, userId: string) {
    const trip = await this.prisma.trip.findFirst({
      where: { id: tripId, deletedAt: null },
      include: {
        participants: {
          where: { userId, status: 'ACTIVE' },
          select: { id: true },
        },
      },
    });
    if (!trip) throw new NotFoundException('Trip not found');
    if (trip.userId !== userId && trip.participants.length === 0) {
      throw new ForbiddenException('You do not have access to this trip');
    }
    return trip;
  }

  private async assertOwner(tripId: string, userId: string) {
    const trip = await this.prisma.trip.findFirst({
      where: { id: tripId, deletedAt: null },
    });
    if (!trip) throw new NotFoundException('Trip not found');
    if (trip.userId !== userId) {
      throw new ForbiddenException('Only the trip owner can edit this trip');
    }
    return trip;
  }

  private async assertDayBelongsToTrip(tripId: string, dayId: string) {
    const day = await this.prisma.tripDay.findFirst({
      where: { id: dayId, tripId },
    });
    if (!day) {
      throw new BadRequestException('Selected day does not belong to this trip');
    }
    return day;
  }

  // ==================== T6 ACCOMMODATIONS ====================

  private formatAccommodation(row: any) {
    return {
      ...row,
      checkInDate: toIsoDate(row.checkInDate),
      checkOutDate: toIsoDate(row.checkOutDate),
      estimatedCost:
        row.estimatedCost !== null && row.estimatedCost !== undefined
          ? Number(row.estimatedCost)
          : null,
    };
  }

  private buildNightCoverage(
    tripStart: Date | null,
    tripEnd: Date | null,
    stays: Array<{
      id: string;
      name: string;
      checkInDate: Date;
      checkOutDate: Date;
    }>,
  ) {
    if (!tripStart || !tripEnd) {
      return { nights: [], coveredCount: 0, uncoveredCount: 0 };
    }
    const start = parseDateUtc(tripStart);
    const end = parseDateUtc(tripEnd);
    const totalNights = Math.max(
      0,
      Math.round((end.getTime() - start.getTime()) / MS_PER_DAY),
    );

    const nights = Array.from({ length: totalNights }, (_, idx) => {
      const nightDate = new Date(start.getTime() + idx * MS_PER_DAY);
      const iso = toIsoDate(nightDate);
      const match = stays.find(
        (s) =>
          parseDateUtc(s.checkInDate).getTime() <= nightDate.getTime() &&
          parseDateUtc(s.checkOutDate).getTime() > nightDate.getTime(),
      );
      return {
        nightNumber: idx + 1,
        date: iso,
        covered: Boolean(match),
        stayId: match?.id ?? null,
        stayName: match?.name ?? null,
      };
    });

    const coveredCount = nights.filter((n) => n.covered).length;
    return {
      nights,
      coveredCount,
      uncoveredCount: nights.length - coveredCount,
    };
  }

  private validateAccommodationDates(
    trip: { startDate: Date | null; endDate: Date | null },
    checkIn: Date,
    checkOut: Date,
  ) {
    if (checkOut.getTime() <= checkIn.getTime()) {
      throw new BadRequestException('Check-out date must be after check-in date');
    }
    if (trip.startDate && checkIn.getTime() < parseDateUtc(trip.startDate).getTime()) {
      throw new BadRequestException('Check-in date must be inside trip dates');
    }
    if (trip.endDate && checkOut.getTime() > parseDateUtc(trip.endDate).getTime()) {
      throw new BadRequestException('Check-out date must be inside trip dates');
    }
  }

  async getAccommodations(tripId: string, userId: string) {
    const trip = await this.assertReadAccess(tripId, userId);
    const stays = await this.prisma.tripAccommodation.findMany({
      where: { tripId },
      orderBy: { checkInDate: 'asc' },
    });

    const coverage = this.buildNightCoverage(trip.startDate, trip.endDate, stays);
    const totalEstimatedCost = stays.reduce(
      (sum, s) => sum + (s.estimatedCost ? Number(s.estimatedCost) : 0),
      0,
    );

    return {
      tripId,
      items: stays.map((s) => this.formatAccommodation(s)),
      coverage,
      totalEstimatedCost,
    };
  }

  async createAccommodation(
    tripId: string,
    userId: string,
    dto: CreateAccommodationDto,
  ) {
    const trip = await this.assertOwner(tripId, userId);
    const checkIn = parseDateUtc(dto.checkInDate);
    const checkOut = parseDateUtc(dto.checkOutDate);
    this.validateAccommodationDates(trip, checkIn, checkOut);

    // Block overlapping stays
    const overlap = await this.prisma.tripAccommodation.findFirst({
      where: {
        tripId,
        checkInDate: { lt: checkOut },
        checkOutDate: { gt: checkIn },
      },
      select: { id: true, name: true },
    });
    if (overlap) {
      throw new BadRequestException(
        `Dates overlap with existing stay "${overlap.name}"`,
      );
    }

    const created = await this.prisma.tripAccommodation.create({
      data: {
        tripId,
        destinationId: dto.destinationId ?? null,
        name: dto.name.trim(),
        address: dto.address?.trim() || null,
        checkInDate: checkIn,
        checkOutDate: checkOut,
        rooms: dto.rooms,
        estimatedCost: dto.estimatedCost ?? null,
        currency: (dto.currency ?? trip.currency ?? 'LKR').toUpperCase(),
        notes: dto.notes?.trim() || null,
      },
    });

    return this.formatAccommodation(created);
  }

  async updateAccommodation(
    tripId: string,
    itemId: string,
    userId: string,
    dto: UpdateAccommodationDto,
  ) {
    const trip = await this.assertOwner(tripId, userId);
    const existing = await this.prisma.tripAccommodation.findFirst({
      where: { id: itemId, tripId },
    });
    if (!existing) throw new NotFoundException('Accommodation not found');

    const checkIn = dto.checkInDate
      ? parseDateUtc(dto.checkInDate)
      : parseDateUtc(existing.checkInDate);
    const checkOut = dto.checkOutDate
      ? parseDateUtc(dto.checkOutDate)
      : parseDateUtc(existing.checkOutDate);

    this.validateAccommodationDates(trip, checkIn, checkOut);

    const overlap = await this.prisma.tripAccommodation.findFirst({
      where: {
        tripId,
        id: { not: itemId },
        checkInDate: { lt: checkOut },
        checkOutDate: { gt: checkIn },
      },
      select: { id: true, name: true },
    });
    if (overlap) {
      throw new BadRequestException(
        `Dates overlap with existing stay "${overlap.name}"`,
      );
    }

    const updated = await this.prisma.tripAccommodation.update({
      where: { id: itemId },
      data: {
        name: dto.name !== undefined ? dto.name.trim() : undefined,
        address: dto.address,
        checkInDate: dto.checkInDate ? checkIn : undefined,
        checkOutDate: dto.checkOutDate ? checkOut : undefined,
        rooms: dto.rooms,
        estimatedCost: dto.estimatedCost,
        notes: dto.notes,
      },
    });

    return this.formatAccommodation(updated);
  }

  async deleteAccommodation(tripId: string, itemId: string, userId: string) {
    await this.assertOwner(tripId, userId);
    const existing = await this.prisma.tripAccommodation.findFirst({
      where: { id: itemId, tripId },
      select: { id: true },
    });
    if (!existing) throw new NotFoundException('Accommodation not found');

    await this.prisma.tripAccommodation.delete({ where: { id: itemId } });
    return { message: 'Accommodation removed' };
  }

  // ==================== T7 TRANSPORTS ====================

  private formatTransport(row: any) {
    return {
      ...row,
      distanceKm:
        row.distanceKm !== null && row.distanceKm !== undefined
          ? Number(row.distanceKm)
          : null,
      estimatedCost:
        row.estimatedCost !== null && row.estimatedCost !== undefined
          ? Number(row.estimatedCost)
          : null,
    };
  }

  async getTransports(tripId: string, userId: string) {
    await this.assertReadAccess(tripId, userId);

    const [days, items, tripPlaces] = await Promise.all([
      this.prisma.tripDay.findMany({
        where: { tripId },
        orderBy: { dayNumber: 'asc' },
      }),
      this.prisma.tripTransport.findMany({
        where: { tripId },
        orderBy: [{ createdAt: 'asc' }],
      }),
      this.prisma.tripPlace.findMany({
        where: { tripId, dayId: { not: null } },
        include: {
          destination: {
            select: { id: true, name: true, latitude: true, longitude: true },
          },
        },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      }),
    ]);

    // Suggest consecutive stop legs per day that don't yet have a saved transport leg
    const suggestedLegs: Array<{
      dayId: string;
      dayNumber: number;
      fromLabel: string;
      toLabel: string;
      fromPlaceId: string;
      toPlaceId: string;
      distanceKm: number;
      durationMin: number;
    }> = [];

    for (const day of days) {
      const dayPlaces = tripPlaces.filter((p) => p.dayId === day.id);
      for (let i = 0; i < dayPlaces.length - 1; i++) {
        const from = dayPlaces[i].destination;
        const to = dayPlaces[i + 1].destination;
        if (!from || !to) continue;

        const alreadyExists = items.some(
          (t) =>
            t.dayId === day.id &&
            ((t.fromPlaceId === from.id && t.toPlaceId === to.id) ||
              (t.fromLabel === from.name && t.toLabel === to.name)),
        );
        if (alreadyExists) continue;

        const distKm = haversineKm(
          from.latitude,
          from.longitude,
          to.latitude,
          to.longitude,
        );
        const estMin = Math.max(10, Math.round((distKm / 35) * 60));
        suggestedLegs.push({
          dayId: day.id,
          dayNumber: day.dayNumber,
          fromLabel: from.name,
          toLabel: to.name,
          fromPlaceId: from.id,
          toPlaceId: to.id,
          distanceKm: distKm,
          durationMin: estMin,
        });
      }
    }

    const totalEstimatedCost = items.reduce(
      (sum, t) => sum + (t.estimatedCost ? Number(t.estimatedCost) : 0),
      0,
    );

    return {
      tripId,
      days,
      items: items.map((t) => this.formatTransport(t)),
      suggestedLegs,
      totalEstimatedCost,
    };
  }

  async createTransport(
    tripId: string,
    userId: string,
    dto: CreateTransportDto,
  ) {
    await this.assertOwner(tripId, userId);
    await this.assertDayBelongsToTrip(tripId, dto.dayId);

    const departsAt = dto.departsAt ? new Date(dto.departsAt) : null;
    const arrivesAt = dto.arrivesAt ? new Date(dto.arrivesAt) : null;
    if (departsAt && arrivesAt && arrivesAt.getTime() <= departsAt.getTime()) {
      throw new BadRequestException('Arrival time must be after departure time');
    }

    const created = await this.prisma.tripTransport.create({
      data: {
        tripId,
        dayId: dto.dayId,
        fromLabel: dto.fromLabel.trim(),
        toLabel: dto.toLabel.trim(),
        fromPlaceId: dto.fromPlaceId ?? null,
        toPlaceId: dto.toPlaceId ?? null,
        mode: dto.mode,
        departsAt,
        arrivesAt,
        distanceKm: dto.distanceKm ?? null,
        durationMin: dto.durationMin ?? null,
        estimatedCost: dto.estimatedCost ?? null,
        notes: dto.notes?.trim() || null,
      },
    });

    return this.formatTransport(created);
  }

  async updateTransport(
    tripId: string,
    itemId: string,
    userId: string,
    dto: UpdateTransportDto,
  ) {
    await this.assertOwner(tripId, userId);
    const existing = await this.prisma.tripTransport.findFirst({
      where: { id: itemId, tripId },
    });
    if (!existing) throw new NotFoundException('Transport leg not found');

    if (dto.dayId && dto.dayId !== existing.dayId) {
      await this.assertDayBelongsToTrip(tripId, dto.dayId);
    }

    const departsAt =
      dto.departsAt !== undefined
        ? dto.departsAt
          ? new Date(dto.departsAt)
          : null
        : existing.departsAt;
    const arrivesAt =
      dto.arrivesAt !== undefined
        ? dto.arrivesAt
          ? new Date(dto.arrivesAt)
          : null
        : existing.arrivesAt;

    if (departsAt && arrivesAt && arrivesAt.getTime() <= departsAt.getTime()) {
      throw new BadRequestException('Arrival time must be after departure time');
    }

    const updated = await this.prisma.tripTransport.update({
      where: { id: itemId },
      data: {
        dayId: dto.dayId,
        fromLabel: dto.fromLabel?.trim(),
        toLabel: dto.toLabel?.trim(),
        mode: dto.mode,
        departsAt,
        arrivesAt,
        distanceKm: dto.distanceKm,
        durationMin: dto.durationMin,
        estimatedCost: dto.estimatedCost,
        notes: dto.notes,
      },
    });

    return this.formatTransport(updated);
  }

  async deleteTransport(tripId: string, itemId: string, userId: string) {
    await this.assertOwner(tripId, userId);
    const existing = await this.prisma.tripTransport.findFirst({
      where: { id: itemId, tripId },
      select: { id: true },
    });
    if (!existing) throw new NotFoundException('Transport leg not found');

    await this.prisma.tripTransport.delete({ where: { id: itemId } });
    return { message: 'Transport leg removed' };
  }

  // ==================== T8 MEALS ====================

  private formatMeal(row: any) {
    return {
      ...row,
      plannedTime: formatTimeFromDate(row.plannedTime),
      estimatedCost:
        row.estimatedCost !== null && row.estimatedCost !== undefined
          ? Number(row.estimatedCost)
          : null,
    };
  }

  async getMeals(tripId: string, userId: string) {
    await this.assertReadAccess(tripId, userId);

    const [days, items] = await Promise.all([
      this.prisma.tripDay.findMany({
        where: { tripId },
        orderBy: { dayNumber: 'asc' },
      }),
      this.prisma.tripMeal.findMany({
        where: { tripId },
        orderBy: [{ createdAt: 'asc' }],
      }),
    ]);

    const totalEstimatedCost = items.reduce(
      (sum, m) => sum + (m.estimatedCost ? Number(m.estimatedCost) : 0),
      0,
    );

    return {
      tripId,
      days,
      items: items.map((m) => this.formatMeal(m)),
      totalEstimatedCost,
    };
  }

  async createMeal(tripId: string, userId: string, dto: CreateMealDto) {
    await this.assertOwner(tripId, userId);
    await this.assertDayBelongsToTrip(tripId, dto.dayId);

    // Rule: One meal per type (breakfast/lunch/dinner) per day; extras allowed as snack
    if (dto.mealType !== 'snack') {
      const existingSlot = await this.prisma.tripMeal.findFirst({
        where: { tripId, dayId: dto.dayId, mealType: dto.mealType },
        select: { id: true },
      });
      if (existingSlot) {
        throw new BadRequestException(
          `A ${dto.mealType} is already planned for this day. Add extras as a snack or edit the existing meal.`,
        );
      }
    }

    const created = await this.prisma.tripMeal.create({
      data: {
        tripId,
        dayId: dto.dayId,
        mealType: dto.mealType,
        name: dto.name.trim(),
        destinationId: dto.destinationId ?? null,
        plannedTime: parseTimeToDate(dto.plannedTime) ?? null,
        estimatedCost: dto.estimatedCost ?? null,
        dietaryNotes: dto.dietaryNotes?.trim() || null,
        source: 'MANUAL',
      },
    });

    return this.formatMeal(created);
  }

  async updateMeal(
    tripId: string,
    itemId: string,
    userId: string,
    dto: UpdateMealDto,
  ) {
    await this.assertOwner(tripId, userId);
    const existing = await this.prisma.tripMeal.findFirst({
      where: { id: itemId, tripId },
    });
    if (!existing) throw new NotFoundException('Meal not found');

    const targetDayId = dto.dayId ?? existing.dayId;
    const targetMealType = dto.mealType ?? existing.mealType;
    if (dto.dayId && dto.dayId !== existing.dayId) {
      await this.assertDayBelongsToTrip(tripId, dto.dayId);
    }

    if (targetMealType !== 'snack') {
      const duplicate = await this.prisma.tripMeal.findFirst({
        where: {
          tripId,
          dayId: targetDayId,
          mealType: targetMealType,
          id: { not: itemId },
        },
        select: { id: true },
      });
      if (duplicate) {
        throw new BadRequestException(
          `A ${targetMealType} is already planned for that day`,
        );
      }
    }

    const updated = await this.prisma.tripMeal.update({
      where: { id: itemId },
      data: {
        dayId: dto.dayId,
        mealType: dto.mealType,
        name: dto.name?.trim(),
        plannedTime: parseTimeToDate(dto.plannedTime),
        estimatedCost: dto.estimatedCost,
        dietaryNotes: dto.dietaryNotes,
      },
    });

    return this.formatMeal(updated);
  }

  async deleteMeal(tripId: string, itemId: string, userId: string) {
    await this.assertOwner(tripId, userId);
    const existing = await this.prisma.tripMeal.findFirst({
      where: { id: itemId, tripId },
      select: { id: true },
    });
    if (!existing) throw new NotFoundException('Meal not found');

    await this.prisma.tripMeal.delete({ where: { id: itemId } });
    return { message: 'Meal removed' };
  }

  // ==================== T9 ACTIVITIES ====================

  private formatActivity(row: any, overlapIds: Set<string>) {
    return {
      ...row,
      startTime: formatTimeFromDate(row.startTime),
      estimatedCost:
        row.estimatedCost !== null && row.estimatedCost !== undefined
          ? Number(row.estimatedCost)
          : null,
      hasTimeOverlap: overlapIds.has(row.id),
    };
  }

  private detectActivityOverlaps(
    activities: Array<{
      id: string;
      dayId: string;
      startTime: Date | null;
      durationMin: number | null;
    }>,
  ): Set<string> {
    const overlapIds = new Set<string>();
    const byDay = new Map<string, typeof activities>();
    for (const act of activities) {
      const list = byDay.get(act.dayId) ?? [];
      list.push(act);
      byDay.set(act.dayId, list);
    }

    for (const list of byDay.values()) {
      const timed = list
        .map((a) => {
          const start = timeToMinutes(formatTimeFromDate(a.startTime));
          if (start === null) return null;
          const end = start + (a.durationMin ?? 60);
          return { id: a.id, start, end };
        })
        .filter((x): x is { id: string; start: number; end: number } =>
          Boolean(x),
        );

      for (let i = 0; i < timed.length; i++) {
        for (let j = i + 1; j < timed.length; j++) {
          if (timed[i].start < timed[j].end && timed[j].start < timed[i].end) {
            overlapIds.add(timed[i].id);
            overlapIds.add(timed[j].id);
          }
        }
      }
    }
    return overlapIds;
  }

  async getActivities(tripId: string, userId: string) {
    const trip = await this.assertReadAccess(tripId, userId);

    const [days, items] = await Promise.all([
      this.prisma.tripDay.findMany({
        where: { tripId },
        orderBy: { dayNumber: 'asc' },
      }),
      this.prisma.tripActivity.findMany({
        where: { tripId },
        orderBy: [{ createdAt: 'asc' }],
      }),
    ]);

    const overlapIds = this.detectActivityOverlaps(items);
    const totalEstimatedCost = items.reduce(
      (sum, a) => sum + (a.estimatedCost ? Number(a.estimatedCost) : 0),
      0,
    );

    return {
      tripId,
      groupSize: trip.travelerCount,
      days,
      items: items.map((a) => this.formatActivity(a, overlapIds)),
      totalEstimatedCost,
    };
  }

  async createActivity(
    tripId: string,
    userId: string,
    dto: CreateActivityDto,
  ) {
    const trip = await this.assertOwner(tripId, userId);
    await this.assertDayBelongsToTrip(tripId, dto.dayId);

    if (
      dto.participants !== undefined &&
      dto.participants > trip.travelerCount
    ) {
      throw new BadRequestException(
        `Participants (${dto.participants}) cannot exceed trip group size (${trip.travelerCount})`,
      );
    }

    const created = await this.prisma.tripActivity.create({
      data: {
        tripId,
        dayId: dto.dayId,
        title: dto.title.trim(),
        category: dto.category?.trim() || null,
        destinationId: dto.destinationId ?? null,
        startTime: parseTimeToDate(dto.startTime) ?? null,
        durationMin: dto.durationMin ?? 60,
        participants: dto.participants ?? trip.travelerCount,
        estimatedCost: dto.estimatedCost ?? null,
        notes: dto.notes?.trim() || null,
        source: 'MANUAL',
      },
    });

    const sameDayItems = await this.prisma.tripActivity.findMany({
      where: { tripId, dayId: dto.dayId },
      select: { id: true, dayId: true, startTime: true, durationMin: true },
    });
    const overlapIds = this.detectActivityOverlaps(sameDayItems);

    return this.formatActivity(created, overlapIds);
  }

  async updateActivity(
    tripId: string,
    itemId: string,
    userId: string,
    dto: UpdateActivityDto,
  ) {
    const trip = await this.assertOwner(tripId, userId);
    const existing = await this.prisma.tripActivity.findFirst({
      where: { id: itemId, tripId },
    });
    if (!existing) throw new NotFoundException('Activity not found');

    if (dto.dayId && dto.dayId !== existing.dayId) {
      await this.assertDayBelongsToTrip(tripId, dto.dayId);
    }

    if (
      dto.participants !== undefined &&
      dto.participants !== null &&
      dto.participants > trip.travelerCount
    ) {
      throw new BadRequestException(
        `Participants (${dto.participants}) cannot exceed trip group size (${trip.travelerCount})`,
      );
    }

    const updated = await this.prisma.tripActivity.update({
      where: { id: itemId },
      data: {
        dayId: dto.dayId,
        title: dto.title?.trim(),
        category: dto.category,
        startTime: parseTimeToDate(dto.startTime),
        durationMin: dto.durationMin,
        participants: dto.participants,
        estimatedCost: dto.estimatedCost,
        notes: dto.notes,
      },
    });

    const sameDayItems = await this.prisma.tripActivity.findMany({
      where: { tripId, dayId: updated.dayId },
      select: { id: true, dayId: true, startTime: true, durationMin: true },
    });
    const overlapIds = this.detectActivityOverlaps(sameDayItems);

    return this.formatActivity(updated, overlapIds);
  }

  async deleteActivity(tripId: string, itemId: string, userId: string) {
    await this.assertOwner(tripId, userId);
    const existing = await this.prisma.tripActivity.findFirst({
      where: { id: itemId, tripId },
      select: { id: true },
    });
    if (!existing) throw new NotFoundException('Activity not found');

    await this.prisma.tripActivity.delete({ where: { id: itemId } });
    return { message: 'Activity removed' };
  }
}
