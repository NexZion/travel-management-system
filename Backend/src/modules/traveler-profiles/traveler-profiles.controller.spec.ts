import {
  INestApplication,
  NotFoundException,
  ValidationPipe,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import request from 'supertest';
import { PrismaService } from 'src/database/prisma/prisma.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TravelerProfilesService } from './traveler-profiles.service';
import { TravelerProfilesController } from './traveler-profiles.controller';

describe('TravelerProfilesController emergency contacts', () => {
  let app: INestApplication;
  const contact = {
    emergencyContactName: 'Alex Traveler',
    emergencyContactPhone: '+94771234567',
  };
  const profileService = {
    getEmergencyContact: jest.fn(),
    upsertEmergencyContact: jest.fn(),
    clearEmergencyContact: jest.fn(),
    updateMyProfile: jest.fn(),
  };
  const jwtService = {
    verify: jest.fn().mockReturnValue({ sub: 'authenticated-user' }),
  };
  const prisma = {
    userRole: {
      findMany: jest.fn().mockResolvedValue([]),
    },
  };

  beforeEach(async () => {
    profileService.getEmergencyContact.mockResolvedValue(contact);
    profileService.upsertEmergencyContact.mockResolvedValue(contact);
    profileService.clearEmergencyContact.mockResolvedValue({
      emergencyContactName: null,
      emergencyContactPhone: null,
    });
    profileService.updateMyProfile.mockResolvedValue({});

    const module: TestingModule = await Test.createTestingModule({
      controllers: [TravelerProfilesController],
      providers: [
        JwtAuthGuard,
        { provide: JwtService, useValue: jwtService },
        { provide: Reflector, useValue: new Reflector() },
        { provide: PrismaService, useValue: prisma },
        { provide: TravelerProfilesService, useValue: profileService },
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
    await app.init();
  });

  afterEach(async () => {
    await app.close();
    jest.clearAllMocks();
  });

  it('requires authentication to get an emergency contact', async () => {
    await request(app.getHttpServer())
      .get('/traveler-profiles/me/emergency-contact')
      .expect(401);
    expect(profileService.getEmergencyContact).not.toHaveBeenCalled();
  });

  it('gets a contact using only the authenticated user ID', async () => {
    await request(app.getHttpServer())
      .get('/traveler-profiles/me/emergency-contact')
      .set('Authorization', 'Bearer valid-token')
      .expect(200)
      .expect(contact);

    expect(profileService.getEmergencyContact).toHaveBeenCalledWith(
      'authenticated-user',
    );
  });

  it('creates or updates a contact without accepting a user ID in the body', async () => {
    await request(app.getHttpServer())
      .put('/traveler-profiles/me/emergency-contact')
      .set('Authorization', 'Bearer valid-token')
      .send({ ...contact, userId: 'another-user' })
      .expect(400);

    expect(profileService.upsertEmergencyContact).not.toHaveBeenCalled();

    await request(app.getHttpServer())
      .put('/traveler-profiles/me/emergency-contact')
      .set('Authorization', 'Bearer valid-token')
      .send(contact)
      .expect(200)
      .expect(contact);

    expect(profileService.upsertEmergencyContact).toHaveBeenCalledWith(
      'authenticated-user',
      contact,
    );
  });

  it('rejects invalid phone numbers', async () => {
    await request(app.getHttpServer())
      .put('/traveler-profiles/me/emergency-contact')
      .set('Authorization', 'Bearer valid-token')
      .send({
        emergencyContactName: 'Alex Traveler',
        emergencyContactPhone: 'not-a-phone',
      })
      .expect(400);

    expect(profileService.upsertEmergencyContact).not.toHaveBeenCalled();
  });

  it('returns 404 for a missing contact and clears an existing contact', async () => {
    profileService.getEmergencyContact.mockRejectedValue(
      new NotFoundException('Emergency contact not found'),
    );
    await request(app.getHttpServer())
      .get('/traveler-profiles/me/emergency-contact')
      .set('Authorization', 'Bearer valid-token')
      .expect(404);

    await request(app.getHttpServer())
      .delete('/traveler-profiles/me/emergency-contact')
      .set('Authorization', 'Bearer valid-token')
      .expect(200)
      .expect({
        emergencyContactName: null,
        emergencyContactPhone: null,
      });

    expect(profileService.clearEmergencyContact).toHaveBeenCalledWith(
      'authenticated-user',
    );
  });

  it('validates emergency phone numbers on the existing profile endpoint', async () => {
    await request(app.getHttpServer())
      .put('/traveler-profiles/me')
      .set('Authorization', 'Bearer valid-token')
      .send({ emergencyContactPhone: 'not-a-phone' })
      .expect(400);

    expect(profileService.updateMyProfile).not.toHaveBeenCalled();
  });
});
