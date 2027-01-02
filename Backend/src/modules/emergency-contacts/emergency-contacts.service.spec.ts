import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from 'src/database/prisma/prisma.service';
import { EmergencyContactsService } from './emergency-contacts.service';

describe('EmergencyContactsService', () => {
  let service: EmergencyContactsService;
  const prisma = {
    district: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
    },
    emergencyContact: {
      findMany: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmergencyContactsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get(EmergencyContactsService);
    prisma.district.findMany.mockResolvedValue([]);
    prisma.district.findUnique.mockResolvedValue({ id: 'district-id' });
    prisma.emergencyContact.findMany.mockResolvedValue([]);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('returns public districts with snake_case coordinates', async () => {
    prisma.district.findMany.mockResolvedValue([
      {
        id: 'district-id',
        name: 'Ampara',
        slug: 'ampara',
        province: 'Eastern',
        centerLatitude: null,
        centerLongitude: null,
      },
    ]);

    await expect(service.listDistricts()).resolves.toEqual({
      data: [
        {
          id: 'district-id',
          name: 'Ampara',
          slug: 'ampara',
          province: 'Eastern',
          center_latitude: null,
          center_longitude: null,
        },
      ],
      total: 1,
    });
  });

  it('filters by district, includes national records, and sorts contacts', async () => {
    prisma.emergencyContact.findMany.mockResolvedValue([
      {
        id: 'national-contact',
        districtId: null,
        type: 'ambulance',
        name: '1990 Suwa Seriya',
        phone: '1990',
        address: null,
        latitude: null,
        longitude: null,
        is24h: true,
        sortOrder: 0,
      },
    ]);

    await expect(
      service.listForDistrict('district-id'),
    ).resolves.toEqual({
      data: [
        {
          id: 'national-contact',
          district_id: null,
          type: 'ambulance',
          name: '1990 Suwa Seriya',
          phone: '1990',
          address: null,
          latitude: null,
          longitude: null,
          is_24h: true,
          sort_order: 0,
        },
      ],
      total: 1,
    });

    expect(prisma.emergencyContact.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          OR: [
            { districtId: 'district-id' },
            { districtId: null },
          ],
        },
        orderBy: [
          { sortOrder: 'asc' },
          { name: 'asc' },
          { id: 'asc' },
        ],
      }),
    );
  });

  it('returns an empty list when no district or national contacts exist', async () => {
    await expect(
      service.listForDistrict('district-id'),
    ).resolves.toEqual({ data: [], total: 0 });
  });

  it('rejects unknown districts before querying contacts', async () => {
    prisma.district.findUnique.mockResolvedValue(null);

    await expect(
      service.listForDistrict('unknown-district'),
    ).rejects.toThrow('District not found');
    expect(prisma.emergencyContact.findMany).not.toHaveBeenCalled();
  });
});
