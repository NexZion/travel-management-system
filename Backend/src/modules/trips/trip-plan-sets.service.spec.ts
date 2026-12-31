import { BadRequestException } from '@nestjs/common';
import { TripPlanSetsService } from './trip-plan-sets.service';

describe('TripPlanSetsService (Task 4: T6-T9)', () => {
  let service: TripPlanSetsService;
  let prisma: any;

  const baseTrip = {
    id: 'trip-1',
    userId: 'user-1',
    currency: 'LKR',
    travelerCount: 4,
    startDate: new Date('2027-01-10T00:00:00.000Z'),
    endDate: new Date('2027-01-13T00:00:00.000Z'), // 3 nights: Jan 10, 11, 12
    participants: [],
  };

  beforeEach(() => {
    prisma = {
      trip: { findFirst: jest.fn().mockResolvedValue(baseTrip) },
      tripDay: {
        findFirst: jest.fn().mockResolvedValue({ id: 'day-1', tripId: 'trip-1' }),
        findMany: jest.fn().mockResolvedValue([]),
      },
      tripAccommodation: {
        findMany: jest.fn(),
        findFirst: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      tripTransport: {
        findMany: jest.fn(),
        findFirst: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      tripMeal: {
        findMany: jest.fn(),
        findFirst: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      tripActivity: {
        findMany: jest.fn(),
        findFirst: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      tripPlace: { findMany: jest.fn().mockResolvedValue([]) },
    };

    service = new TripPlanSetsService(prisma);
  });

  // --- T6 Accommodations ---
  it('blocks accommodation outside trip dates', async () => {
    await expect(
      service.createAccommodation('trip-1', 'user-1', {
        name: 'Ella Resort',
        checkInDate: '2027-01-09',
        checkOutDate: '2027-01-11',
        rooms: 1,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('blocks overlapping accommodations', async () => {
    prisma.tripAccommodation.findFirst.mockResolvedValue({
      id: 'stay-1',
      name: 'Existing Stay',
    });

    await expect(
      service.createAccommodation('trip-1', 'user-1', {
        name: 'Second Stay',
        checkInDate: '2027-01-10',
        checkOutDate: '2027-01-12',
        rooms: 1,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('calculates night-by-night coverage accurately', async () => {
    prisma.tripAccommodation.findMany.mockResolvedValue([
      {
        id: 'stay-1',
        name: 'Ella Green Stay',
        checkInDate: new Date('2027-01-10T00:00:00.000Z'),
        checkOutDate: new Date('2027-01-12T00:00:00.000Z'), // covers 10 & 11, leaves 12 uncovered
        rooms: 1,
        estimatedCost: 24000,
      },
    ]);

    const res = await service.getAccommodations('trip-1', 'user-1');

    expect(res.coverage.nights).toHaveLength(3);
    expect(res.coverage.coveredCount).toBe(2);
    expect(res.coverage.uncoveredCount).toBe(1);
    expect(res.totalEstimatedCost).toBe(24000);
  });

  // --- T7 Transport ---
  it('blocks transport where arrival is before departure', async () => {
    await expect(
      service.createTransport('trip-1', 'user-1', {
        dayId: 'day-1',
        fromLabel: 'Kandy',
        toLabel: 'Ella',
        mode: 'train',
        departsAt: '2027-01-10T10:00:00.000Z',
        arrivesAt: '2027-01-10T09:00:00.000Z',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  // --- T8 Meals ---
  it('blocks duplicate breakfast on the same day, but allows multiple snacks', async () => {
    prisma.tripMeal.findFirst.mockResolvedValueOnce({ id: 'meal-1' });
    await expect(
      service.createMeal('trip-1', 'user-1', {
        dayId: 'day-1',
        mealType: 'breakfast',
        name: 'Cafe Chill',
      }),
    ).rejects.toThrow(BadRequestException);

    prisma.tripMeal.create.mockResolvedValueOnce({
      id: 'meal-snack',
      dayId: 'day-1',
      mealType: 'snack',
      name: 'King Coconut Stop',
      plannedTime: null,
      estimatedCost: 500,
    });
    const snack = await service.createMeal('trip-1', 'user-1', {
      dayId: 'day-1',
      mealType: 'snack',
      name: 'King Coconut Stop',
      estimatedCost: 500,
    });
    expect(snack.mealType).toBe('snack');
  });

  // --- T9 Activities ---
  it('blocks activity when participants exceed trip group size', async () => {
    await expect(
      service.createActivity('trip-1', 'user-1', {
        dayId: 'day-1',
        title: 'Zipline',
        participants: 6, // groupSize is 4
        durationMin: 60,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('flags time overlaps for activities on the same day', async () => {
    prisma.tripActivity.findMany.mockResolvedValue([
      {
        id: 'act-1',
        dayId: 'day-1',
        title: 'Sunrise Hike',
        startTime: new Date('1970-01-01T08:00:00.000Z'),
        durationMin: 120, // 08:00 - 10:00
        estimatedCost: 3000,
      },
      {
        id: 'act-2',
        dayId: 'day-1',
        title: 'Tea Factory Tour',
        startTime: new Date('1970-01-01T09:30:00.000Z'),
        durationMin: 60, // 09:30 - 10:30 (overlaps!)
        estimatedCost: 2000,
      },
    ]);

    const res = await service.getActivities('trip-1', 'user-1');

    expect(res.items[0].hasTimeOverlap).toBe(true);
    expect(res.items[1].hasTimeOverlap).toBe(true);
    expect(res.totalEstimatedCost).toBe(5000);
  });
});
