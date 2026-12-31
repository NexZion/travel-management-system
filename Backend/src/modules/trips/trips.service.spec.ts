import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { BudgetRange, TripStatus } from '@prisma/client';
import { TripsService } from './trips.service';

function futureDateStr(daysFromNow: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

describe('TripsService (Task 2)', () => {
  let service: TripsService;
  let prisma: any;
  let redisService: any;

  beforeEach(() => {
    const tx = {
      trip: {
        create: jest.fn(),
        update: jest.fn(),
        findUnique: jest.fn(),
      },
      tripDay: {
        createMany: jest.fn(),
        update: jest.fn(),
        deleteMany: jest.fn(),
      },
      tripPlace: {
        updateMany: jest.fn(),
      },
      tripDestination: {
        createMany: jest.fn(),
      },
    };

    prisma = {
      travelStyle: { findFirst: jest.fn(), create: jest.fn() },
      vibe: { findFirst: jest.fn(), create: jest.fn() },
      trip: {
        findFirst: jest.fn(),
        findMany: jest.fn(),
        update: jest.fn(),
      },
      tripParticipant: {
        findMany: jest.fn(),
      },
      tripDay: {
        findMany: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
      },
      $transaction: jest.fn((fn: any) => fn(tx)),
      __tx: tx,
    };

    redisService = {
      getClient: jest.fn(() => ({ isOpen: false })),
    };

    service = new TripsService(prisma, redisService);
  });

  it('rejects a trip with a past start date', async () => {
    await expect(
      service.create(
        {
          title: 'Past Trip',
          startDate: futureDateStr(-2),
          endDate: futureDateStr(2),
        },
        { sub: 'user-1' },
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects a trip where end date is before start date', async () => {
    await expect(
      service.create(
        {
          title: 'Backwards Trip',
          startDate: futureDateStr(5),
          endDate: futureDateStr(3),
        },
        { sub: 'user-1' },
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects a trip longer than 30 days', async () => {
    await expect(
      service.create(
        {
          title: 'Too Long Trip',
          startDate: futureDateStr(1),
          endDate: futureDateStr(35),
        },
        { sub: 'user-1' },
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('creates a draft trip and auto-generates trip_days', async () => {
    prisma.travelStyle.findFirst.mockResolvedValue({ id: 'style-1' });
    prisma.vibe.findFirst.mockResolvedValue({ id: 'vibe-1' });

    const startStr = futureDateStr(5);
    const endStr = futureDateStr(7); // 3 days

    prisma.__tx.trip.create.mockResolvedValue({ id: 'trip-1' });
    prisma.__tx.tripDay.createMany.mockResolvedValue({ count: 3 });
    prisma.__tx.trip.findUnique.mockResolvedValue({
      id: 'trip-1',
      slug: 'ella-escape-123',
      title: 'Ella Escape',
      description: null,
      tripType: 'COUPLE',
      status: TripStatus.DRAFT,
      startDate: new Date(`${startStr}T00:00:00.000Z`),
      endDate: new Date(`${endStr}T00:00:00.000Z`),
      totalDays: 3,
      travelerCount: 2,
      budgetTotal: 75000,
      currency: 'LKR',
      budgetRange: BudgetRange.MID,
      coverImage: null,
      notes: null,
      isPublic: false,
      clonedFromTripId: null,
      days: [
        { id: 'd1', dayNumber: 1 },
        { id: 'd2', dayNumber: 2 },
        { id: 'd3', dayNumber: 3 },
      ],
      _count: {
        tripPlaces: 0,
        tripDestinations: 0,
        accommodations: 0,
        transports: 0,
        meals: 0,
        activities: 0,
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const result = await service.create(
      {
        title: 'Ella Escape',
        tripType: 'couple',
        startDate: startStr,
        endDate: endStr,
        groupSize: 2,
        budgetTotal: 75000,
      },
      { id: 'user-1' },
    );

    expect(prisma.__tx.tripDay.createMany).toHaveBeenCalledWith({
      data: expect.arrayContaining([
        expect.objectContaining({ tripId: 'trip-1', dayNumber: 1, title: 'Day 1' }),
        expect.objectContaining({ tripId: 'trip-1', dayNumber: 2, title: 'Day 2' }),
        expect.objectContaining({ tripId: 'trip-1', dayNumber: 3, title: 'Day 3' }),
      ]),
    });
    expect(result.status).toBe(TripStatus.DRAFT);
    expect(result.totalDays).toBe(3);
    expect(result.suggestedNextStep.href).toBe('/app/trips/trip-1/places');
  });

  it('moves removed-day places to unscheduled when trip dates are shortened', async () => {
    const startStr = futureDateStr(10);
    const oldEndStr = futureDateStr(13); // 4 days
    const newEndStr = futureDateStr(11); // 2 days

    prisma.trip.findFirst.mockResolvedValue({
      id: 'trip-1',
      userId: 'user-1',
      startDate: new Date(`${startStr}T00:00:00.000Z`),
      endDate: new Date(`${oldEndStr}T00:00:00.000Z`),
      days: [
        { id: 'd1', dayNumber: 1 },
        { id: 'd2', dayNumber: 2 },
        { id: 'd3', dayNumber: 3 },
        { id: 'd4', dayNumber: 4 },
      ],
    });

    prisma.__tx.trip.update.mockResolvedValue({});
    prisma.__tx.tripDay.update.mockResolvedValue({});
    prisma.__tx.tripPlace.updateMany.mockResolvedValue({ count: 2 });
    prisma.__tx.tripDay.deleteMany.mockResolvedValue({ count: 2 });
    prisma.__tx.trip.findUnique.mockResolvedValue({
      id: 'trip-1',
      slug: 's',
      title: 'Updated',
      status: TripStatus.DRAFT,
      totalDays: 2,
      travelerCount: 2,
      days: [
        { id: 'd1', dayNumber: 1 },
        { id: 'd2', dayNumber: 2 },
      ],
      _count: {},
    });

    const result = await service.updateTrip(
      'trip-1',
      { endDate: newEndStr },
      'user-1',
    );

    expect(prisma.__tx.tripPlace.updateMany).toHaveBeenCalledWith({
      where: { tripId: 'trip-1', dayId: { in: ['d3', 'd4'] } },
      data: { dayId: null },
    });
    expect(prisma.__tx.tripDay.deleteMany).toHaveBeenCalledWith({
      where: { id: { in: ['d3', 'd4'] } },
    });
    expect(result.movedToUnscheduledCount).toBe(2);
  });

  it('blocks deleting non-draft trips and tells user to cancel instead', async () => {
    prisma.trip.findFirst.mockResolvedValue({
      id: 'trip-1',
      userId: 'user-1',
      status: TripStatus.PUBLISHED,
    });

    await expect(service.deleteTrip('trip-1', 'user-1')).rejects.toThrow(
      BadRequestException,
    );
  });

  it('soft-deletes draft trips', async () => {
    prisma.trip.findFirst.mockResolvedValue({
      id: 'trip-1',
      userId: 'user-1',
      status: TripStatus.DRAFT,
    });
    prisma.trip.update.mockResolvedValue({});

    const res = await service.deleteTrip('trip-1', 'user-1');

    expect(prisma.trip.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'trip-1' },
        data: expect.objectContaining({ deletedAt: expect.any(Date) }),
      }),
    );
    expect(res.message).toBe('Trip deleted successfully');
  });

  it('cancels a published trip and blocks cancelling a completed trip', async () => {
    prisma.trip.findFirst.mockResolvedValueOnce({
      id: 'trip-1',
      userId: 'user-1',
      status: TripStatus.PUBLISHED,
    });
    prisma.trip.update.mockResolvedValueOnce({
      id: 'trip-1',
      slug: 's',
      title: 'Trip',
      status: TripStatus.CANCELLED,
      travelerCount: 2,
      _count: {},
    });

    const cancelled = await service.cancelTrip('trip-1', 'user-1');
    expect(cancelled.status).toBe(TripStatus.CANCELLED);

    prisma.trip.findFirst.mockResolvedValueOnce({
      id: 'trip-2',
      userId: 'user-1',
      status: TripStatus.COMPLETED,
    });
    await expect(service.cancelTrip('trip-2', 'user-1')).rejects.toThrow(
      BadRequestException,
    );
  });

  it('forbids non-owners from editing or deleting a trip', async () => {
    prisma.trip.findFirst.mockResolvedValue({
      id: 'trip-1',
      userId: 'owner-1',
      status: TripStatus.DRAFT,
    });

    await expect(service.deleteTrip('trip-1', 'stranger-2')).rejects.toThrow(
      ForbiddenException,
    );
  });
});
