import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BudgetRange, TripStatus } from '@prisma/client';
import { randomBytes } from 'crypto';
import { PrismaService } from 'src/database/prisma/prisma.service';
import { RedisService } from 'src/redis/redis.service';
import { CreateTripDto } from './dto/create-trip.dto';
import { UpdateTripDto } from './dto/update-trip.dto';
import { UpdateTripDestinationDto } from './dto/update-trip-destination.dto';
import { UpdateTripDayDto } from './dto/update-trip-day.dto';

const MAX_TRIP_DAYS = 30;
const MS_PER_DAY = 1000 * 60 * 60 * 24;

function parseDateOnlyUtc(value: string | Date): Date {
  if (value instanceof Date) {
    return new Date(
      Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate()),
    );
  }
  const isoDate = value.slice(0, 10);
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) {
    throw new BadRequestException('Invalid date format. Expected YYYY-MM-DD.');
  }
  return new Date(Date.UTC(y, m - 1, d));
}

function todayUtc(): Date {
  const now = new Date();
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
}

function addDaysUtc(base: Date, offset: number): Date {
  return new Date(base.getTime() + offset * MS_PER_DAY);
}

function deriveBudgetRange(budgetTotal?: number | null): BudgetRange {
  if (budgetTotal === undefined || budgetTotal === null) {
    return BudgetRange.MID;
  }
  if (budgetTotal <= 50000) return BudgetRange.BUDGET;
  if (budgetTotal <= 200000) return BudgetRange.MID;
  if (budgetTotal <= 500000) return BudgetRange.PREMIUM;
  return BudgetRange.LUXURY;
}

@Injectable()
export class TripsService {
  constructor(
    private prisma: PrismaService,
    private readonly redisService: RedisService,
  ) {}

  private validateDateRange(
    startInput: string | Date,
    endInput: string | Date,
    options: { allowPastStart?: boolean } = {},
  ): { startDate: Date; endDate: Date; totalDays: number } {
    const startDate = parseDateOnlyUtc(startInput);
    const endDate = parseDateOnlyUtc(endInput);

    if (!options.allowPastStart && startDate.getTime() < todayUtc().getTime()) {
      throw new BadRequestException('Start date cannot be in the past');
    }

    if (endDate.getTime() < startDate.getTime()) {
      throw new BadRequestException('End date cannot be before start date');
    }

    const totalDays =
      Math.round((endDate.getTime() - startDate.getTime()) / MS_PER_DAY) + 1;

    if (totalDays > MAX_TRIP_DAYS) {
      throw new BadRequestException(
        `A trip cannot exceed ${MAX_TRIP_DAYS} days`,
      );
    }

    return { startDate, endDate, totalDays };
  }

  private async resolveDefaultStyleAndVibe(
    travelStyleId?: string,
    vibeId?: string,
  ): Promise<{ travelStyleId: string; vibeId: string }> {
    let resolvedStyleId = travelStyleId;
    let resolvedVibeId = vibeId;

    if (!resolvedStyleId) {
      const existingStyle = await this.prisma.travelStyle.findFirst({
        select: { id: true },
      });
      if (existingStyle) {
        resolvedStyleId = existingStyle.id;
      } else {
        const created = await this.prisma.travelStyle.create({
          data: {
            name: 'Balanced',
            description: 'Default travel style',
          },
          select: { id: true },
        });
        resolvedStyleId = created.id;
      }
    }

    if (!resolvedVibeId) {
      const existingVibe = await this.prisma.vibe.findFirst({
        select: { id: true },
      });
      if (existingVibe) {
        resolvedVibeId = existingVibe.id;
      } else {
        const created = await this.prisma.vibe.create({
          data: {
            name: 'Explorer',
            description: 'Default trip vibe',
          },
          select: { id: true },
        });
        resolvedVibeId = created.id;
      }
    }

    return { travelStyleId: resolvedStyleId, vibeId: resolvedVibeId };
  }

  private formatTripCard(trip: any, role: 'OWNER' | 'MEMBER' = 'OWNER') {
    const counts = trip._count ?? {};
    const placesCount = (counts.tripPlaces ?? 0) + (counts.tripDestinations ?? 0);
    const stayCount = counts.accommodations ?? 0;
    const transportCount = counts.transports ?? 0;
    const mealsCount = counts.meals ?? 0;
    const activitiesCount = counts.activities ?? 0;

    const checklist = {
      places: placesCount > 0,
      stay: stayCount > 0,
      transport: transportCount > 0,
      meals: mealsCount > 0,
      activities: activitiesCount > 0,
    };

    const completedSteps = Object.values(checklist).filter(Boolean).length;
    const percentage = Math.round((completedSteps / 5) * 100);

    let suggestedNextStep = {
      label: 'Select places',
      href: `/app/trips/${trip.id}/places`,
    };

    if (trip.status === TripStatus.COMPLETED) {
      suggestedNextStep = {
        label: 'Write a review',
        href: `/app/trips/${trip.id}/review`,
      };
    } else if (trip.status === TripStatus.CANCELLED) {
      suggestedNextStep = {
        label: 'Duplicate trip',
        href: `/app/trips/${trip.id}/edit`,
      };
    } else if (!checklist.places) {
      suggestedNextStep = {
        label: 'Select places',
        href: `/app/trips/${trip.id}/places`,
      };
    } else if (!checklist.stay) {
      suggestedNextStep = {
        label: 'Plan accommodation',
        href: `/app/trips/${trip.id}/stay`,
      };
    } else if (!checklist.transport) {
      suggestedNextStep = {
        label: 'Plan transport',
        href: `/app/trips/${trip.id}/transport`,
      };
    } else if (!checklist.meals) {
      suggestedNextStep = {
        label: 'Plan meals',
        href: `/app/trips/${trip.id}/meals`,
      };
    } else if (!checklist.activities) {
      suggestedNextStep = {
        label: 'Plan activities',
        href: `/app/trips/${trip.id}/activities`,
      };
    } else if (trip.status === TripStatus.DRAFT) {
      suggestedNextStep = {
        label: 'Build itinerary',
        href: `/app/trips/${trip.id}/itinerary`,
      };
    } else if (trip.status === TripStatus.PLANNED) {
      suggestedNextStep = {
        label: 'Publish trip',
        href: `/app/trips/${trip.id}/publish`,
      };
    } else {
      suggestedNextStep = {
        label: 'Open final plan',
        href: `/app/trips/${trip.id}/plan`,
      };
    }

    return {
      id: trip.id,
      slug: trip.slug,
      title: trip.title,
      description: trip.description,
      tripType: trip.tripType ?? 'SOLO',
      status: trip.status,
      startDate: trip.startDate,
      endDate: trip.endDate,
      totalDays: trip.totalDays ?? trip.days?.length ?? 0,
      groupSize: trip.travelerCount,
      travelerCount: trip.travelerCount,
      budgetTotal: trip.budgetTotal !== null && trip.budgetTotal !== undefined
        ? Number(trip.budgetTotal)
        : null,
      currency: trip.currency ?? 'LKR',
      budgetRange: trip.budgetRange,
      coverImage: trip.coverImage ?? null,
      notes: trip.notes ?? null,
      isPublic: trip.isPublic,
      clonedFromTripId: trip.clonedFromTripId ?? null,
      role,
      planCompleteness: {
        ...checklist,
        completedSteps,
        totalSteps: 5,
        percentage,
      },
      suggestedNextStep,
      days: trip.days ?? undefined,
      createdAt: trip.createdAt,
      updatedAt: trip.updatedAt,
    };
  }

  private async invalidateUserTripsCache(userId: string) {
    try {
      const redis = this.redisService.getClient();
      if (!redis || !redis.isOpen) return;
      const keys = await redis.keys(`trips:user:${userId}:*`);
      if (keys.length > 0) {
        await redis.del(keys);
      }
    } catch {
      // Redis cache invalidation is best-effort
    }
  }

  async create(dto: CreateTripDto, user: any) {
    const userId = user.id ?? user.sub;
    const { startDate, endDate, totalDays } = this.validateDateRange(
      dto.startDate,
      dto.endDate,
      { allowPastStart: false },
    );

    const groupSize = dto.groupSize ?? dto.travelerCount ?? 1;
    const tripType = (dto.tripType ?? 'SOLO').toUpperCase();
    const { travelStyleId, vibeId } = await this.resolveDefaultStyleAndVibe(
      dto.travelStyleId,
      dto.vibeId,
    );

    const createdTrip = await this.prisma.$transaction(async (tx) => {
      const trip = await tx.trip.create({
        data: {
          title: dto.title.trim(),
          slug: this.generateTripSlug(dto.title),
          description: dto.description?.trim() ?? null,
          userId,
          tripType,
          status: TripStatus.DRAFT,
          travelStyleId,
          vibeId,
          budgetRange: dto.budgetRange ?? deriveBudgetRange(dto.budgetTotal),
          budgetTotal: dto.budgetTotal ?? null,
          currency: (dto.currency ?? 'LKR').toUpperCase(),
          startDate,
          endDate,
          totalDays,
          travelerCount: groupSize,
          coverImage: dto.coverImage?.trim() || null,
          notes: dto.notes?.trim() || null,
        },
      });

      const dayRows = Array.from({ length: totalDays }, (_, idx) => ({
        tripId: trip.id,
        dayNumber: idx + 1,
        date: addDaysUtc(startDate, idx),
        title: `Day ${idx + 1}`,
      }));

      await tx.tripDay.createMany({ data: dayRows });

      return tx.trip.findUnique({
        where: { id: trip.id },
        include: {
          days: { orderBy: { dayNumber: 'asc' } },
          _count: {
            select: {
              tripPlaces: true,
              tripDestinations: true,
              accommodations: true,
              transports: true,
              meals: true,
              activities: true,
            },
          },
        },
      });
    });

    await this.invalidateUserTripsCache(userId);
    return this.formatTripCard(createdTrip, 'OWNER');
  }

  async findAll(userId: string, filters: any = {}) {
    const ownedTrips = await this.prisma.trip.findMany({
      where: {
        userId,
        deletedAt: null,
        status: filters.status ?? undefined,
        travelStyleId: filters.travelStyleId ?? undefined,
        vibeId: filters.vibeId ?? undefined,
      },
      include: {
        _count: {
          select: {
            tripPlaces: true,
            tripDestinations: true,
            accommodations: true,
            transports: true,
            meals: true,
            activities: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const participations = await this.prisma.tripParticipant.findMany({
      where: {
        userId,
        status: 'ACTIVE',
        trip: {
          deletedAt: null,
          userId: { not: userId },
        },
      },
      include: {
        trip: {
          include: {
            _count: {
              select: {
                tripPlaces: true,
                tripDestinations: true,
                accommodations: true,
                transports: true,
                meals: true,
                activities: true,
              },
            },
          },
        },
      },
      orderBy: { joinedAt: 'desc' },
    });

    const myTrips = ownedTrips.map((trip) => this.formatTripCard(trip, 'OWNER'));
    const joinedTrips = participations.map((p) =>
      this.formatTripCard(p.trip, 'MEMBER'),
    );

    const activeCount = myTrips.filter(
      (t) => t.status !== TripStatus.COMPLETED && t.status !== TripStatus.CANCELLED,
    ).length;
    const pastCount = myTrips.filter(
      (t) => t.status === TripStatus.COMPLETED,
    ).length;
    const publishedCount = myTrips.filter(
      (t) => t.status === TripStatus.PUBLISHED,
    ).length;

    return {
      myTrips,
      joinedTrips,
      summary: {
        totalOwned: myTrips.length,
        activeCount,
        pastCount,
        joinedCount: joinedTrips.length,
        publishedCount,
        pendingJoinRequestsCount: 0,
        incomingJoinRequestsCount: 0,
      },
    };
  }

  async findOne(tripId: string, userId: string) {
    const trip = await this.prisma.trip.findFirst({
      where: {
        id: tripId,
        deletedAt: null,
      },
      include: {
        days: { orderBy: { dayNumber: 'asc' } },
        participants: {
          where: { userId, status: 'ACTIVE' },
          select: { id: true, role: true },
        },
        tripDestinations: {
          orderBy: { visitOrder: 'asc' },
          include: { destination: true },
        },
        _count: {
          select: {
            tripPlaces: true,
            tripDestinations: true,
            accommodations: true,
            transports: true,
            meals: true,
            activities: true,
          },
        },
      },
    });

    if (!trip) {
      throw new NotFoundException('Trip not found');
    }

    const isOwner = trip.userId === userId;
    const isMember = trip.participants.length > 0;
    if (!isOwner && !isMember) {
      throw new ForbiddenException('You do not have access to this trip');
    }

    return this.formatTripCard(trip, isOwner ? 'OWNER' : 'MEMBER');
  }

  async getDays(tripId: string, userId: string) {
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

    return this.prisma.tripDay.findMany({
      where: { tripId },
      orderBy: { dayNumber: 'asc' },
    });
  }

  async updateDay(
    tripId: string,
    dayId: string,
    dto: UpdateTripDayDto,
    userId: string,
  ) {
    const trip = await this.prisma.trip.findFirst({
      where: { id: tripId, deletedAt: null },
      select: { id: true, userId: true },
    });

    if (!trip) {
      throw new NotFoundException('Trip not found');
    }
    if (trip.userId !== userId) {
      throw new ForbiddenException('Only the trip owner can edit trip days');
    }

    const day = await this.prisma.tripDay.findFirst({
      where: { id: dayId, tripId },
    });
    if (!day) {
      throw new NotFoundException('Trip day not found');
    }

    return this.prisma.tripDay.update({
      where: { id: dayId },
      data: {
        title: dto.title !== undefined ? dto.title.trim() : undefined,
        notes: dto.notes !== undefined ? dto.notes.trim() : undefined,
      },
    });
  }

  async updateTrip(tripId: string, dto: UpdateTripDto, userId: string) {
    const trip = await this.prisma.trip.findFirst({
      where: { id: tripId, deletedAt: null },
      include: {
        days: { orderBy: { dayNumber: 'asc' } },
      },
    });

    if (!trip) {
      throw new NotFoundException('Trip not found');
    }
    if (trip.userId !== userId) {
      throw new ForbiddenException('You do not own this trip');
    }

    const nextStartInput = dto.startDate ?? trip.startDate;
    const nextEndInput = dto.endDate ?? trip.endDate;
    const datesChanged = Boolean(dto.startDate || dto.endDate);

    let validatedDates: {
      startDate: Date;
      endDate: Date;
      totalDays: number;
    } | null = null;

    if (datesChanged) {
      if (!nextStartInput || !nextEndInput) {
        throw new BadRequestException(
          'Both startDate and endDate are required when updating trip dates',
        );
      }
      validatedDates = this.validateDateRange(nextStartInput, nextEndInput, {
        allowPastStart: !dto.startDate,
      });
    }

    const groupSize = dto.groupSize ?? dto.travelerCount;
    let movedToUnscheduledCount = 0;

    const updatedTrip = await this.prisma.$transaction(async (tx) => {
      await tx.trip.update({
        where: { id: tripId },
        data: {
          title: dto.title !== undefined ? dto.title.trim() : undefined,
          description:
            dto.description !== undefined ? dto.description.trim() : undefined,
          tripType: dto.tripType ? dto.tripType.toUpperCase() : undefined,
          status: dto.status,
          travelStyleId: dto.travelStyleId,
          vibeId: dto.vibeId,
          budgetRange:
            dto.budgetRange ??
            (dto.budgetTotal !== undefined
              ? deriveBudgetRange(dto.budgetTotal)
              : undefined),
          budgetTotal: dto.budgetTotal,
          currency: dto.currency ? dto.currency.toUpperCase() : undefined,
          coverImage: dto.coverImage,
          notes: dto.notes,
          travelerCount: groupSize,
          startDate: validatedDates?.startDate,
          endDate: validatedDates?.endDate,
          totalDays: validatedDates?.totalDays,
        },
      });

      if (validatedDates) {
        const { startDate, totalDays } = validatedDates;
        const existingDays = trip.days;

        // 1. Update dates for kept days
        const keptDays = existingDays.filter((d) => d.dayNumber <= totalDays);
        for (const day of keptDays) {
          await tx.tripDay.update({
            where: { id: day.id },
            data: { date: addDaysUtc(startDate, day.dayNumber - 1) },
          });
        }

        // 2. If shortened: move places on removed days to unscheduled pool (dayId = null) and delete removed days
        const removedDays = existingDays.filter((d) => d.dayNumber > totalDays);
        if (removedDays.length > 0) {
          const removedIds = removedDays.map((d) => d.id);
          const moved = await tx.tripPlace.updateMany({
            where: { tripId, dayId: { in: removedIds } },
            data: { dayId: null },
          });
          movedToUnscheduledCount = moved.count;

          await tx.tripDay.deleteMany({
            where: { id: { in: removedIds } },
          });
        }

        // 3. If extended: create new empty days
        const existingMaxDay =
          existingDays.length > 0
            ? existingDays[existingDays.length - 1].dayNumber
            : 0;
        if (totalDays > existingMaxDay) {
          const newDays = Array.from(
            { length: totalDays - existingMaxDay },
            (_, idx) => {
              const dayNumber = existingMaxDay + idx + 1;
              return {
                tripId,
                dayNumber,
                date: addDaysUtc(startDate, dayNumber - 1),
                title: `Day ${dayNumber}`,
              };
            },
          );
          await tx.tripDay.createMany({ data: newDays });
        }
      }

      return tx.trip.findUnique({
        where: { id: tripId },
        include: {
          days: { orderBy: { dayNumber: 'asc' } },
          _count: {
            select: {
              tripPlaces: true,
              tripDestinations: true,
              accommodations: true,
              transports: true,
              meals: true,
              activities: true,
            },
          },
        },
      });
    });

    await this.invalidateUserTripsCache(userId);
    return {
      ...this.formatTripCard(updatedTrip, 'OWNER'),
      movedToUnscheduledCount,
    };
  }

  async deleteTrip(tripId: string, userId: string) {
    const trip = await this.prisma.trip.findFirst({
      where: { id: tripId, deletedAt: null },
    });

    if (!trip) {
      throw new NotFoundException('Trip not found');
    }
    if (trip.userId !== userId) {
      throw new ForbiddenException('You do not own this trip');
    }
    if (trip.status !== TripStatus.DRAFT) {
      throw new BadRequestException(
        'Only draft trips can be deleted. Use Cancel trip instead.',
      );
    }

    await this.prisma.trip.update({
      where: { id: tripId },
      data: { deletedAt: new Date() },
    });

    await this.invalidateUserTripsCache(userId);
    return { message: 'Trip deleted successfully' };
  }

  async cancelTrip(tripId: string, userId: string) {
    const trip = await this.prisma.trip.findFirst({
      where: { id: tripId, deletedAt: null },
    });

    if (!trip) {
      throw new NotFoundException('Trip not found');
    }
    if (trip.userId !== userId) {
      throw new ForbiddenException('You do not own this trip');
    }
    if (trip.status === TripStatus.COMPLETED) {
      throw new BadRequestException('Completed trips cannot be cancelled');
    }
    if (trip.status === TripStatus.CANCELLED) {
      throw new BadRequestException('Trip is already cancelled');
    }

    const updated = await this.prisma.trip.update({
      where: { id: tripId },
      data: { status: TripStatus.CANCELLED },
      include: {
        _count: {
          select: {
            tripPlaces: true,
            tripDestinations: true,
            accommodations: true,
            transports: true,
            meals: true,
            activities: true,
          },
        },
      },
    });

    await this.invalidateUserTripsCache(userId);
    return this.formatTripCard(updated, 'OWNER');
  }

  async duplicateTrip(tripId: string, userId: string) {
    const trip = await this.prisma.trip.findFirst({
      where: { id: tripId, deletedAt: null },
      include: {
        days: { orderBy: { dayNumber: 'asc' } },
        tripDestinations: true,
      },
    });

    if (!trip || trip.userId !== userId) {
      throw new ForbiddenException(
        "You don't have permission to duplicate this trip",
      );
    }

    const duplicated = await this.prisma.$transaction(async (tx) => {
      const newTrip = await tx.trip.create({
        data: {
          userId: trip.userId,
          title: `${trip.title} (Copy)`.slice(0, 160),
          slug: this.generateTripSlug(`${trip.title} Copy`),
          description: trip.description,
          tripType: trip.tripType,
          status: TripStatus.DRAFT,
          travelStyleId: trip.travelStyleId,
          vibeId: trip.vibeId,
          budgetRange: trip.budgetRange,
          budgetTotal: trip.budgetTotal,
          currency: trip.currency,
          startDate: trip.startDate,
          endDate: trip.endDate,
          totalDays: trip.totalDays,
          travelerCount: trip.travelerCount,
          coverImage: trip.coverImage,
          notes: trip.notes,
          clonedFromTripId: trip.id,
          isPublic: false,
          shareToken: null,
        },
      });

      if (trip.days.length > 0) {
        await tx.tripDay.createMany({
          data: trip.days.map((d) => ({
            tripId: newTrip.id,
            dayNumber: d.dayNumber,
            date: d.date,
            title: d.title,
            notes: d.notes,
            startPlaceId: d.startPlaceId,
            endPlaceId: d.endPlaceId,
          })),
        });
      }

      if (trip.tripDestinations.length > 0) {
        await tx.tripDestination.createMany({
          data: trip.tripDestinations.map((d) => ({
            tripId: newTrip.id,
            destinationId: d.destinationId,
            visitOrder: d.visitOrder,
            arrivalDate: d.arrivalDate,
            departureDate: d.departureDate,
            nights: d.nights,
            notes: d.notes,
          })),
        });
      }

      return tx.trip.findUnique({
        where: { id: newTrip.id },
        include: {
          _count: {
            select: {
              tripPlaces: true,
              tripDestinations: true,
              accommodations: true,
              transports: true,
              meals: true,
              activities: true,
            },
          },
        },
      });
    });

    await this.invalidateUserTripsCache(userId);
    return {
      message: 'Trip duplicated successfully',
      newTripId: duplicated!.id,
      trip: this.formatTripCard(duplicated, 'OWNER'),
    };
  }

  /**
   * Public endpoints for Developer 1 public browse frames (G4, G5).
   * Never exposes owner email, phone, or emergency contacts.
   */
  async getPublicTrips() {
    const trips = await this.prisma.trip.findMany({
      where: {
        deletedAt: null,
        isPublic: true,
        status: { in: [TripStatus.PUBLISHED, TripStatus.PLANNED] },
      },
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        tripType: true,
        status: true,
        startDate: true,
        endDate: true,
        totalDays: true,
        travelerCount: true,
        budgetTotal: true,
        currency: true,
        coverImage: true,
        user: {
          select: {
            id: true,
            full_name: true,
            avatar: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });

    return {
      data: trips.map((t) => ({
        id: t.id,
        slug: t.slug,
        title: t.title,
        description: t.description,
        tripType: t.tripType,
        status: t.status,
        startDate: t.startDate,
        endDate: t.endDate,
        totalDays: t.totalDays,
        groupSize: t.travelerCount,
        budgetTotal: t.budgetTotal ? Number(t.budgetTotal) : null,
        currency: t.currency,
        coverImage: t.coverImage,
        host: {
          firstName: t.user.full_name.trim().split(/\s+/)[0] || t.user.full_name,
          avatar: t.user.avatar,
        },
      })),
    };
  }

  async getPublicTripBySlug(slug: string) {
    const trip = await this.prisma.trip.findFirst({
      where: {
        slug,
        deletedAt: null,
        isPublic: true,
        status: { in: [TripStatus.PUBLISHED, TripStatus.PLANNED] },
      },
      include: {
        days: { orderBy: { dayNumber: 'asc' } },
        user: {
          select: {
            id: true,
            full_name: true,
            avatar: true,
          },
        },
      },
    });

    if (!trip) {
      throw new NotFoundException('Public trip not found');
    }

    return {
      data: {
        id: trip.id,
        slug: trip.slug,
        title: trip.title,
        description: trip.description,
        tripType: trip.tripType,
        status: trip.status,
        startDate: trip.startDate,
        endDate: trip.endDate,
        totalDays: trip.totalDays,
        groupSize: trip.travelerCount,
        budgetTotal: trip.budgetTotal ? Number(trip.budgetTotal) : null,
        currency: trip.currency,
        coverImage: trip.coverImage,
        days: trip.days.map((d) => ({
          id: d.id,
          dayNumber: d.dayNumber,
          date: d.date,
          title: d.title,
        })),
        host: {
          firstName:
            trip.user.full_name.trim().split(/\s+/)[0] || trip.user.full_name,
          avatar: trip.user.avatar,
        },
      },
    };
  }

  // --- Legacy destination & share helpers kept intact ---

  async addDestination(tripId: string, userId: string, dto: any) {
    const trip = await this.prisma.trip.findFirst({
      where: { id: tripId, userId, deletedAt: null },
    });
    if (!trip) {
      throw new NotFoundException('Trip not found');
    }

    const lastStop = await this.prisma.tripDestination.findFirst({
      where: { tripId },
      orderBy: { visitOrder: 'desc' },
    });
    const nextOrder = dto.visitOrder ?? (lastStop?.visitOrder ?? 0) + 1;

    return this.prisma.tripDestination.create({
      data: {
        tripId,
        destinationId: dto.destinationId,
        visitOrder: nextOrder,
        arrivalDate: dto.arrivalDate ? new Date(dto.arrivalDate) : null,
        departureDate: dto.departureDate ? new Date(dto.departureDate) : null,
        notes: dto.notes,
      },
    });
  }

  async reorder(tripId: string, orderedIds: string[], userId: string) {
    const trip = await this.prisma.trip.findUnique({ where: { id: tripId } });
    if (!trip || trip.userId !== userId) {
      throw new ForbiddenException('You cannot modify this trip');
    }

    return this.prisma.$transaction(async (tx) => {
      for (let i = 0; i < orderedIds.length; i++) {
        await tx.tripDestination.updateMany({
          where: { tripId, destinationId: orderedIds[i] },
          data: { visitOrder: i + 1 },
        });
      }
    });
  }

  private generateTripSlug(title: string): string {
    const base =
      title
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 170) || 'trip';

    return `${base}-${randomBytes(8).toString('hex')}`;
  }

  async generateShareLink(tripId: string, userId: string) {
    const trip = await this.prisma.trip.findUnique({ where: { id: tripId } });
    if (!trip || trip.userId !== userId) {
      throw new ForbiddenException('You do not own this trip');
    }

    const token = randomBytes(32).toString('hex');
    await this.prisma.trip.update({
      where: { id: tripId },
      data: { shareToken: token, isPublic: true },
    });

    return {
      shareToken: token,
      shareUrl: `http://localhost:3000/trips/share/${token}`,
    };
  }

  async getSharedTrip(token: string) {
    const trip = await this.prisma.trip.findFirst({
      where: { shareToken: token, isPublic: true, deletedAt: null },
      include: {
        tripDestinations: {
          orderBy: { visitOrder: 'asc' },
          include: { destination: true },
        },
      },
    });
    if (!trip) {
      throw new NotFoundException('Shared trip not found');
    }
    return trip;
  }

  async updateTripDestination(
    tripId: string,
    stopId: string,
    dto: UpdateTripDestinationDto,
    userId: string,
  ) {
    const trip = await this.prisma.trip.findUnique({ where: { id: tripId } });
    if (!trip) throw new NotFoundException('Trip not found');
    if (trip.userId !== userId) {
      throw new ForbiddenException('You do not own this trip');
    }

    const stop = await this.prisma.tripDestination.findUnique({
      where: { id: stopId },
    });
    if (!stop) throw new NotFoundException('Trip destination not found');

    const arrivalDate = dto.arrivalDate
      ? new Date(dto.arrivalDate)
      : stop.arrivalDate;
    const departureDate = dto.departureDate
      ? new Date(dto.departureDate)
      : stop.departureDate;

    let nights = stop.nights;
    if (arrivalDate && departureDate) {
      nights = Math.ceil(
        (departureDate.getTime() - arrivalDate.getTime()) / MS_PER_DAY,
      );
    }

    return this.prisma.tripDestination.update({
      where: { id: stopId },
      data: {
        arrivalDate: dto.arrivalDate ? new Date(dto.arrivalDate) : undefined,
        departureDate: dto.departureDate
          ? new Date(dto.departureDate)
          : undefined,
        notes: dto.notes,
        nights,
      },
    });
  }

  async removeTripDestination(tripId: string, stopId: string, userId: string) {
    const trip = await this.prisma.trip.findUnique({ where: { id: tripId } });
    if (!trip) throw new NotFoundException('Trip not found');
    if (trip.userId !== userId) {
      throw new ForbiddenException('You do not own this trip');
    }

    const stop = await this.prisma.tripDestination.findUnique({
      where: { id: stopId },
    });
    if (!stop) throw new NotFoundException('Trip destination not found');

    await this.prisma.$transaction(async (tx) => {
      await tx.tripDestination.delete({ where: { id: stopId } });
      const remainingStops = await tx.tripDestination.findMany({
        where: { tripId },
        orderBy: { visitOrder: 'asc' },
      });
      for (let i = 0; i < remainingStops.length; i++) {
        await tx.tripDestination.update({
          where: { id: remainingStops[i].id },
          data: { visitOrder: i + 1 },
        });
      }
    });

    return { message: 'Destination removed successfully' };
  }
}
