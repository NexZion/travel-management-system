import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/database/prisma/prisma.service';

@Injectable()
export class EmergencyContactsService {
  constructor(private readonly prisma: PrismaService) {}

  async listDistricts() {
    const districts = await this.prisma.district.findMany({
      orderBy: [{ province: 'asc' }, { name: 'asc' }],
      select: {
        id: true,
        name: true,
        slug: true,
        province: true,
        centerLatitude: true,
        centerLongitude: true,
      },
    });

    return {
      data: districts.map((district) => ({
        id: district.id,
        name: district.name,
        slug: district.slug,
        province: district.province,
        center_latitude: district.centerLatitude,
        center_longitude: district.centerLongitude,
      })),
      total: districts.length,
    };
  }

  async listForDistrict(districtId: string) {
    const district = await this.prisma.district.findUnique({
      where: { id: districtId },
      select: { id: true },
    });

    if (!district) {
      throw new NotFoundException('District not found');
    }

    const contacts = await this.prisma.emergencyContact.findMany({
      // National services have no district and are included without duplicate rows.
      where: {
        OR: [{ districtId }, { districtId: null }],
      },
      orderBy: [
        { sortOrder: 'asc' },
        { name: 'asc' },
        { id: 'asc' },
      ],
      select: {
        id: true,
        districtId: true,
        type: true,
        name: true,
        phone: true,
        address: true,
        latitude: true,
        longitude: true,
        is24h: true,
        sortOrder: true,
      },
    });

    return {
      data: contacts.map((contact) => ({
        id: contact.id,
        district_id: contact.districtId,
        type: contact.type,
        name: contact.name,
        phone: contact.phone,
        address: contact.address,
        latitude: contact.latitude,
        longitude: contact.longitude,
        is_24h: contact.is24h,
        sort_order: contact.sortOrder,
      })),
      total: contacts.length,
    };
  }
}
