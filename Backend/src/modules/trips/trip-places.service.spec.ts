import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { TripPlacesService } from './trip-places.service';

describe('TripPlacesService (Task 3)', () => {
  let service: TripPlacesService;
  let prisma: any;

  beforeEach(() => {
    const tx = {
      tripPlace: {
        findFirst: jest.fn(),
        findMany: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };

    prisma = {
      trip: { findFirst: jest.fn() },
      destination: { findUnique: jest.fn() },
      tripDay: { findFirst: jest.fn(), findMany: jest.fn() },
      tripPlace: {
        findFirst: jest.fn(),
        findMany: jest.fn(),
        create: jest.fn(),
        count: jest.fn(),
      },
      $transaction: jest.fn((fn: any) => fn(tx)),
      __tx: tx,
    };

    service = new TripPlacesService(prisma);
  });

  it('adds a place to a trip day and flags overloadedWarning above 6 places', async () => {
    prisma.trip.findFirst.mockResolvedValue({ id: 'trip-1', userId: 'user-1' });
    prisma.destination.findUnique.mockResolvedValue({ id: 'dest-1' });
    prisma.tripDay.findFirst.mockResolvedValue({ id: 'day-1' });
    prisma.tripPlace.findFirst
      .mockResolvedValueOnce(null) // no duplicate
      .mockResolvedValueOnce({ sortOrder: 5 }); // last sortOrder
    prisma.tripPlace.create.mockResolvedValue({
      id: 'tp-7',
      tripId: 'trip-1',
      destinationId: 'dest-1',
      dayId: 'day-1',
      sortOrder: 6,
      notes: 'Sunrise view',
      source: 'MANUAL',
      createdAt: new Date(),
      destination: { id: 'dest-1', name: 'Nine Arch Bridge', entryFee: null },
    });
    prisma.tripPlace.count.mockResolvedValue(7);

    const res = await service.addTripPlace('trip-1', 'user-1', {
      destinationId: 'dest-1',
      dayId: 'day-1',
      notes: 'Sunrise view',
    });

    expect(res.place.id).toBe('tp-7');
    expect(res.place.sortOrder).toBe(6);
    expect(res.dayPlaceCount).toBe(7);
    expect(res.overloadedWarning).toBe(true);
  });

  it('blocks adding the same place twice on the same day', async () => {
    prisma.trip.findFirst.mockResolvedValue({ id: 'trip-1', userId: 'user-1' });
    prisma.destination.findUnique.mockResolvedValue({ id: 'dest-1' });
    prisma.tripDay.findFirst.mockResolvedValue({ id: 'day-1' });
    prisma.tripPlace.findFirst.mockResolvedValue({ id: 'existing-tp' });

    await expect(
      service.addTripPlace('trip-1', 'user-1', {
        destinationId: 'dest-1',
        dayId: 'day-1',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('blocks moving a place to a day that already contains the same destination', async () => {
    prisma.trip.findFirst.mockResolvedValue({ id: 'trip-1', userId: 'user-1' });
    prisma.tripPlace.findFirst
      .mockResolvedValueOnce({
        id: 'tp-1',
        tripId: 'trip-1',
        destinationId: 'dest-1',
        dayId: null,
        sortOrder: 0,
      })
      .mockResolvedValueOnce({ id: 'tp-dup' });
    prisma.tripDay.findFirst.mockResolvedValue({ id: 'day-2' });

    await expect(
      service.updateTripPlace('trip-1', 'tp-1', 'user-1', { dayId: 'day-2' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('returns places grouped by day and unassigned bucket with overload warning', async () => {
    prisma.trip.findFirst.mockResolvedValue({
      id: 'trip-1',
      userId: 'user-1',
      participants: [],
    });
    prisma.tripDay.findMany.mockResolvedValue([
      { id: 'day-1', dayNumber: 1, date: new Date(), title: 'Day 1', notes: '' },
    ]);
    prisma.tripPlace.findMany.mockResolvedValue([
      {
        id: 'tp-1',
        tripId: 'trip-1',
        destinationId: 'd1',
        dayId: 'day-1',
        sortOrder: 0,
        notes: null,
        source: 'MANUAL',
        createdAt: new Date(),
        destination: { id: 'd1', name: 'Ella Rock', entryFee: 0 },
      },
      {
        id: 'tp-2',
        tripId: 'trip-1',
        destinationId: 'd2',
        dayId: null,
        sortOrder: 0,
        notes: null,
        source: 'MANUAL',
        createdAt: new Date(),
        destination: { id: 'd2', name: 'Ravana Falls', entryFee: null },
      },
    ]);

    const res = await service.getTripPlaces('trip-1', 'user-1');

    expect(res.totalPlaces).toBe(2);
    expect(res.days[0].places).toHaveLength(1);
    expect(res.days[0].overloadedWarning).toBe(false);
    expect(res.unassigned).toHaveLength(1);
  });

  it('removes a trip place and re-sequences remaining items', async () => {
    prisma.trip.findFirst.mockResolvedValue({ id: 'trip-1', userId: 'user-1' });
    prisma.tripPlace.findFirst.mockResolvedValue({
      id: 'tp-1',
      dayId: 'day-1',
    });
    prisma.__tx.tripPlace.delete.mockResolvedValue({});
    prisma.__tx.tripPlace.findMany.mockResolvedValue([
      { id: 'tp-2' },
      { id: 'tp-3' },
    ]);
    prisma.__tx.tripPlace.update.mockResolvedValue({});

    const res = await service.removeTripPlace('trip-1', 'tp-1', 'user-1');

    expect(prisma.__tx.tripPlace.delete).toHaveBeenCalledWith({
      where: { id: 'tp-1' },
    });
    expect(prisma.__tx.tripPlace.update).toHaveBeenCalledTimes(2);
    expect(res.message).toBe('Place removed from trip');
  });

  it('forbids non-owners from adding places', async () => {
    prisma.trip.findFirst.mockResolvedValue({ id: 'trip-1', userId: 'owner-1' });

    await expect(
      service.addTripPlace('trip-1', 'stranger-2', {
        destinationId: 'dest-1',
      }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('throws NotFoundException when trip does not exist', async () => {
    prisma.trip.findFirst.mockResolvedValue(null);

    await expect(
      service.getTripPlaces('missing-trip', 'user-1'),
    ).rejects.toThrow(NotFoundException);
  });
});
