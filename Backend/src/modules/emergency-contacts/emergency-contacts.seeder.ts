import { PrismaClient } from '@prisma/client';
import {
  DISTRICT_SEEDS,
  EMERGENCY_CONTACT_SEEDS,
} from './emergency-contact.seed-data';

export async function seedEmergencyReferenceData(
  prisma: PrismaClient,
): Promise<void> {
  const districtIds = new Map<string, string>();

  for (const district of DISTRICT_SEEDS) {
    const savedDistrict = await prisma.district.upsert({
      where: { slug: district.slug },
      update: {},
      create: {
        ...district,
        centerLatitude: null,
        centerLongitude: null,
      },
      select: { id: true },
    });

    districtIds.set(district.slug, savedDistrict.id);
  }

  for (const contact of EMERGENCY_CONTACT_SEEDS) {
    const districtId = contact.districtSlug
      ? districtIds.get(contact.districtSlug)
      : null;

    if (contact.districtSlug && !districtId) {
      throw new Error(
        `Emergency contact seed references unknown district slug: ${contact.districtSlug}`,
      );
    }

    const { districtSlug: _districtSlug, id, ...fields } = contact;
    const data = { ...fields, districtId };

    await prisma.emergencyContact.upsert({
      where: { id },
      create: { id, ...data },
      update: data,
    });
  }
}
