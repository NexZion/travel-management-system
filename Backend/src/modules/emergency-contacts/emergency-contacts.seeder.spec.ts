import { PrismaClient } from '@prisma/client';
import {
  DISTRICT_SEEDS,
  EMERGENCY_CONTACT_SEEDS,
} from './emergency-contact.seed-data';
import { seedEmergencyReferenceData } from './emergency-contacts.seeder';

type DistrictUpsertArgs = {
  where: { slug: string };
  create: { id: string; slug: string };
  update: Record<string, never>;
};

type ContactUpsertArgs = {
  where: { id: string };
  create: { id: string; districtId: string | null; phone: string };
  update: Record<string, unknown>;
};

describe('seedEmergencyReferenceData', () => {
  const districtUpsert = jest.fn(
    async (args: DistrictUpsertArgs) => ({
      id: args.create.id,
    }),
  );
  const contactUpsert = jest.fn(
    async (_args: ContactUpsertArgs) => ({}),
  );
  const prisma = {
    district: { upsert: districtUpsert },
    emergencyContact: { upsert: contactUpsert },
  } as unknown as PrismaClient;

  beforeEach(() => {
    districtUpsert.mockClear();
    contactUpsert.mockClear();
  });

  it('uses stable unique IDs and upserts districts and verified contacts', async () => {
    const districtIds = DISTRICT_SEEDS.map(({ id }) => id);
    const contactIds = EMERGENCY_CONTACT_SEEDS.map(({ id }) => id);

    expect(new Set(districtIds).size).toBe(DISTRICT_SEEDS.length);
    expect(new Set(contactIds).size).toBe(
      EMERGENCY_CONTACT_SEEDS.length,
    );

    await seedEmergencyReferenceData(prisma);

    expect(districtUpsert).toHaveBeenCalledTimes(DISTRICT_SEEDS.length);
    expect(contactUpsert).toHaveBeenCalledTimes(
      EMERGENCY_CONTACT_SEEDS.length,
    );
    expect(districtUpsert.mock.calls[0][0]).toMatchObject({
      where: { slug: DISTRICT_SEEDS[0].slug },
      update: {},
      create: {
        id: DISTRICT_SEEDS[0].id,
        slug: DISTRICT_SEEDS[0].slug,
      },
    });
    expect(contactUpsert.mock.calls[0][0]).toMatchObject({
      where: { id: EMERGENCY_CONTACT_SEEDS[0].id },
      create: {
        id: EMERGENCY_CONTACT_SEEDS[0].id,
        districtId: null,
        phone: '119',
      },
    });
  });

  it('can be rerun using the same stable upsert keys without deletion calls', async () => {
    await seedEmergencyReferenceData(prisma);
    await seedEmergencyReferenceData(prisma);

    expect(districtUpsert).toHaveBeenCalledTimes(
      DISTRICT_SEEDS.length * 2,
    );
    expect(contactUpsert).toHaveBeenCalledTimes(
      EMERGENCY_CONTACT_SEEDS.length * 2,
    );
    expect(
      districtUpsert.mock.calls.map(([args]) => args.where.slug),
    ).toEqual([
      ...DISTRICT_SEEDS.map(({ slug }) => slug),
      ...DISTRICT_SEEDS.map(({ slug }) => slug),
    ]);
    expect(
      contactUpsert.mock.calls.map(([args]) => args.where.id),
    ).toEqual([
      ...EMERGENCY_CONTACT_SEEDS.map(({ id }) => id),
      ...EMERGENCY_CONTACT_SEEDS.map(({ id }) => id),
    ]);
  });
});
