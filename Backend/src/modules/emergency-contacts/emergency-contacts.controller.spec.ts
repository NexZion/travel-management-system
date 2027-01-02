import { INestApplication, ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Reflector } from '@nestjs/core';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { PrismaService } from 'src/database/prisma/prisma.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { DistrictsController } from './districts.controller';
import { EmergencyContactsController } from './emergency-contacts.controller';
import { EmergencyContactsService } from './emergency-contacts.service';

describe('EmergencyContactsController', () => {
  let app: INestApplication;
  const districtId = 'c0a80123-0000-4000-8000-000000000001';
  const service = {
    listDistricts: jest.fn(),
    listForDistrict: jest.fn(),
  };
  const jwtService = {
    verify: jest.fn(),
  };
  const prisma = {
    userRole: {
      findMany: jest.fn(),
    },
  };

  beforeEach(async () => {
    service.listDistricts.mockResolvedValue({
      data: [
        {
          id: districtId,
          name: 'Ampara',
          slug: 'ampara',
          province: 'Eastern',
          center_latitude: null,
          center_longitude: null,
        },
      ],
      total: 1,
    });
    service.listForDistrict.mockResolvedValue({
      data: [
        {
          id: '2d39938d-1ad1-4ad3-9c0a-d32474b8ab32',
          district_id: districtId,
          type: 'police',
          name: 'Amapara',
          phone: '063-2222223',
          address: null,
          latitude: null,
          longitude: null,
          is_24h: true,
          sort_order: 10,
        },
      ],
      total: 1,
    });

    const module: TestingModule = await Test.createTestingModule({
      controllers: [DistrictsController, EmergencyContactsController],
      providers: [
        JwtAuthGuard,
        PermissionsGuard,
        { provide: JwtService, useValue: jwtService },
        { provide: Reflector, useValue: new Reflector() },
        { provide: PrismaService, useValue: prisma },
        { provide: EmergencyContactsService, useValue: service },
      ],
    }).compile();

    app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalGuards(
      app.get(JwtAuthGuard),
      app.get(PermissionsGuard),
    );
    await app.init();
  });

  afterEach(async () => {
    await app.close();
    jest.clearAllMocks();
  });

  it('lists districts publicly with snake_case coordinate fields', async () => {
    await request(app.getHttpServer())
      .get('/districts')
      .expect(200)
      .expect({
        data: [
          {
            id: districtId,
            name: 'Ampara',
            slug: 'ampara',
            province: 'Eastern',
            center_latitude: null,
            center_longitude: null,
          },
        ],
        total: 1,
      });

    expect(jwtService.verify).not.toHaveBeenCalled();
  });

  it('lists emergency contacts publicly using district_id', async () => {
    await request(app.getHttpServer())
      .get(`/emergency-contacts?district_id=${districtId}`)
      .expect(200)
      .expect((response) => {
        expect(response.body.data[0]).toMatchObject({
          district_id: districtId,
          type: 'police',
          is_24h: true,
          sort_order: 10,
        });
        expect(response.body.total).toBe(1);
      });

    expect(service.listForDistrict).toHaveBeenCalledWith(districtId);
    expect(jwtService.verify).not.toHaveBeenCalled();
  });

  it('rejects missing or malformed district_id values', async () => {
    await request(app.getHttpServer())
      .get('/emergency-contacts')
      .expect(400);

    await request(app.getHttpServer())
      .get('/emergency-contacts?district_id=not-a-uuid')
      .expect(400);

    expect(service.listForDistrict).not.toHaveBeenCalled();
  });

  it('returns an empty result without error when there are no contacts', async () => {
    service.listForDistrict.mockResolvedValue({ data: [], total: 0 });

    await request(app.getHttpServer())
      .get(`/emergency-contacts?district_id=${districtId}`)
      .expect(200)
      .expect({ data: [], total: 0 });
  });
});
