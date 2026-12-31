import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import * as bcrypt from 'bcrypt';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// Manual data arrays (no Faker, per project convention)
const DISTRICTS = [
  {
    name: 'Colombo',
    slug: 'colombo',
    province: 'Western',
    centerLatitude: 6.9271,
    centerLongitude: 79.8612,
  },
  {
    name: 'Kandy',
    slug: 'kandy',
    province: 'Central',
    centerLatitude: 7.2906,
    centerLongitude: 80.6337,
  },
  {
    name: 'Badulla',
    slug: 'badulla',
    province: 'Uva',
    centerLatitude: 6.9934,
    centerLongitude: 81.055,
  },
  {
    name: 'Galle',
    slug: 'galle',
    province: 'Southern',
    centerLatitude: 6.0535,
    centerLongitude: 80.221,
  },
  {
    name: 'Matara',
    slug: 'matara',
    province: 'Southern',
    centerLatitude: 5.9549,
    centerLongitude: 80.555,
  },
  {
    name: 'Matale',
    slug: 'matale',
    province: 'Central',
    centerLatitude: 7.4675,
    centerLongitude: 80.6234,
  },
  {
    name: 'Nuwara Eliya',
    slug: 'nuwara-eliya',
    province: 'Central',
    centerLatitude: 6.9497,
    centerLongitude: 80.7891,
  },
  {
    name: 'Hambantota',
    slug: 'hambantota',
    province: 'Southern',
    centerLatitude: 6.1429,
    centerLongitude: 81.1212,
  },
  {
    name: 'Trincomalee',
    slug: 'trincomalee',
    province: 'Eastern',
    centerLatitude: 8.5874,
    centerLongitude: 81.2152,
  },
  {
    name: 'Jaffna',
    slug: 'jaffna',
    province: 'Northern',
    centerLatitude: 9.6615,
    centerLongitude: 80.0255,
  },
];

const DESTINATIONS = [
  {
    name: 'Nine Arch Bridge',
    slug: 'nine-arch-bridge-ella',
    districtSlug: 'badulla',
    description:
      'Iconic colonial-era stone railway viaduct surrounded by lush tea plantations in Ella.',
    coverImage:
      'https://images.unsplash.com/photo-1586861635167-e5223aadc9fe?w=900&auto=format&fit=crop&q=80',
    latitude: 6.8768,
    longitude: 81.0608,
    address: 'Gotuwala, Ella',
    rating: 4.8,
    reviewCount: 420,
    averageVisitDurationMinutes: 90,
    entryFee: 0,
  },
  {
    name: "Little Adam's Peak",
    slug: 'little-adams-peak-ella',
    districtSlug: 'badulla',
    description:
      'Scenic 45-minute ridge hike offering panoramic sunrise and sunset views over Ella Gap.',
    coverImage:
      'https://images.unsplash.com/photo-1546708973-b339540b5162?w=900&auto=format&fit=crop&q=80',
    latitude: 6.8667,
    longitude: 81.0642,
    address: 'Passara Road, Ella',
    rating: 4.7,
    reviewCount: 315,
    averageVisitDurationMinutes: 120,
    entryFee: 0,
  },
  {
    name: 'Ravana Falls',
    slug: 'ravana-falls-ella',
    districtSlug: 'badulla',
    description:
      'Dramatic 25-meter cascading waterfall right along the Ella-Wellawaya road.',
    coverImage:
      'https://images.unsplash.com/photo-1588416936097-41850ab3d86d?w=900&auto=format&fit=crop&q=80',
    latitude: 6.8409,
    longitude: 81.0544,
    address: 'Wellawaya-Ella-Kumbalwela Hwy, Ella',
    rating: 4.5,
    reviewCount: 280,
    averageVisitDurationMinutes: 45,
    entryFee: 0,
  },
  {
    name: 'Sigiriya Lion Rock',
    slug: 'sigiriya-lion-rock',
    districtSlug: 'matale',
    description:
      'UNESCO World Heritage 5th-century rock fortress with ancient frescoes, water gardens, and summit palace ruins.',
    coverImage:
      'https://images.unsplash.com/photo-1588598198321-9735fd52455b?w=900&auto=format&fit=crop&q=80',
    latitude: 7.957,
    longitude: 80.7603,
    address: 'Sigiriya, Matale District',
    rating: 4.9,
    reviewCount: 890,
    averageVisitDurationMinutes: 180,
    entryFee: 10800,
  },
  {
    name: 'Dambulla Cave Temple',
    slug: 'dambulla-cave-temple',
    districtSlug: 'matale',
    description:
      'Largest and best-preserved cave temple complex in Sri Lanka with over 150 Buddha statues and murals.',
    coverImage:
      'https://images.unsplash.com/photo-1566296314736-6eaac1ca0cb9?w=900&auto=format&fit=crop&q=80',
    latitude: 7.8567,
    longitude: 80.649,
    address: 'Kandy-Jaffna Hwy, Dambulla',
    rating: 4.7,
    reviewCount: 510,
    averageVisitDurationMinutes: 120,
    entryFee: 2000,
  },
  {
    name: 'Temple of the Sacred Tooth Relic',
    slug: 'temple-of-the-tooth-kandy',
    districtSlug: 'kandy',
    description:
      'Sri Dalada Maligawa, the historic royal Buddhist temple beside Kandy Lake.',
    coverImage:
      'https://images.unsplash.com/photo-1620619767323-b95a89183081?w=900&auto=format&fit=crop&q=80',
    latitude: 7.2936,
    longitude: 80.6413,
    address: 'Sri Dalada Veediya, Kandy',
    rating: 4.8,
    reviewCount: 740,
    averageVisitDurationMinutes: 90,
    entryFee: 2000,
  },
  {
    name: 'Royal Botanical Gardens, Peradeniya',
    slug: 'peradeniya-botanical-gardens',
    districtSlug: 'kandy',
    description:
      'Sprawling 147-acre botanical garden famous for its orchid house, royal palm avenue, and giant bamboo.',
    coverImage:
      'https://images.unsplash.com/photo-1580910527739-556eb89f9d65?w=900&auto=format&fit=crop&q=80',
    latitude: 7.2683,
    longitude: 80.5966,
    address: 'Peradeniya Road, Kandy',
    rating: 4.7,
    reviewCount: 460,
    averageVisitDurationMinutes: 150,
    entryFee: 3000,
  },
  {
    name: 'Galle Dutch Fort',
    slug: 'galle-dutch-fort',
    districtSlug: 'galle',
    description:
      '16th-century coastal fortress with cobblestone lanes, rampart sunset walks, cafes, and lighthouse.',
    coverImage:
      'https://images.unsplash.com/photo-1578507065211-1c4e99a5fd24?w=900&auto=format&fit=crop&q=80',
    latitude: 6.0267,
    longitude: 80.217,
    address: 'Church Street, Galle Fort',
    rating: 4.8,
    reviewCount: 680,
    averageVisitDurationMinutes: 180,
    entryFee: 0,
  },
  {
    name: 'Unawatuna Beach',
    slug: 'unawatuna-beach',
    districtSlug: 'galle',
    description:
      'Golden crescent bay with calm turquoise waters ideal for swimming, snorkeling, and beachfront dining.',
    coverImage:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900&auto=format&fit=crop&q=80',
    latitude: 6.01,
    longitude: 80.2493,
    address: 'Unawatuna, Galle',
    rating: 4.6,
    reviewCount: 390,
    averageVisitDurationMinutes: 180,
    entryFee: 0,
  },
  {
    name: 'Mirissa Beach & Coconut Tree Hill',
    slug: 'mirissa-beach-coconut-tree-hill',
    districtSlug: 'matara',
    description:
      'Lively southern surf beach, whale-watching hub, and iconic palm-covered red cliff headland.',
    coverImage:
      'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=900&auto=format&fit=crop&q=80',
    latitude: 5.9447,
    longitude: 80.4592,
    address: 'Mirissa, Matara District',
    rating: 4.8,
    reviewCount: 530,
    averageVisitDurationMinutes: 180,
    entryFee: 0,
  },
  {
    name: 'Yala National Park',
    slug: 'yala-national-park',
    districtSlug: 'hambantota',
    description:
      'Premier wildlife safari reserve renowned for Sri Lankan leopards, elephants, sloth bears, and coastal lagoons.',
    coverImage:
      'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=900&auto=format&fit=crop&q=80',
    latitude: 6.3728,
    longitude: 81.5169,
    address: 'Palatupana Entrance, Yala',
    rating: 4.8,
    reviewCount: 610,
    averageVisitDurationMinutes: 240,
    entryFee: 12000,
  },
  {
    name: "Horton Plains & World's End",
    slug: 'horton-plains-worlds-end',
    districtSlug: 'nuwara-eliya',
    description:
      'Misty cloud-forest plateau trail leading to a sheer 870m escarpment drop and Baker’s Falls.',
    coverImage:
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=900&auto=format&fit=crop&q=80',
    latitude: 6.8096,
    longitude: 80.8023,
    address: 'Ohiya, Nuwara Eliya',
    rating: 4.8,
    reviewCount: 440,
    averageVisitDurationMinutes: 210,
    entryFee: 9500,
  },
  {
    name: 'Gregory Lake',
    slug: 'gregory-lake-nuwara-eliya',
    districtSlug: 'nuwara-eliya',
    description:
      'Cool highland lakeside park in Nuwara Eliya with boat rides, cycling paths, and tea-estate views.',
    coverImage:
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=900&auto=format&fit=crop&q=80',
    latitude: 6.9565,
    longitude: 80.7793,
    address: 'Peradeniya-Badulla Hwy, Nuwara Eliya',
    rating: 4.4,
    reviewCount: 295,
    averageVisitDurationMinutes: 90,
    entryFee: 500,
  },
  {
    name: 'Galle Face Green & Lotus Tower',
    slug: 'galle-face-green-colombo',
    districtSlug: 'colombo',
    description:
      'Oceanfront urban promenade in Colombo famous for sunset strolls, isso wade street food, and city skyline views.',
    coverImage:
      'https://images.unsplash.com/photo-1590073242678-70ee3fc28e8e?w=900&auto=format&fit=crop&q=80',
    latitude: 6.9271,
    longitude: 79.8442,
    address: 'Galle Road, Colombo 03',
    rating: 4.5,
    reviewCount: 520,
    averageVisitDurationMinutes: 90,
    entryFee: 0,
  },
  {
    name: 'Pigeon Island National Park',
    slug: 'pigeon-island-trincomalee',
    districtSlug: 'trincomalee',
    description:
      'Marine national park off Nilaveli Beach with coral reefs, sea turtles, and blacktip reef sharks.',
    coverImage:
      'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=900&auto=format&fit=crop&q=80',
    latitude: 8.7219,
    longitude: 81.2044,
    address: 'Nilaveli, Trincomalee',
    rating: 4.7,
    reviewCount: 245,
    averageVisitDurationMinutes: 180,
    entryFee: 8500,
  },
  {
    name: 'Nallur Kandaswamy Kovil',
    slug: 'nallur-kandaswamy-kovil-jaffna',
    districtSlug: 'jaffna',
    description:
      'Grand golden-gopuram Hindu temple in the heart of Jaffna, renowned for its architecture and annual festival.',
    coverImage:
      'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=900&auto=format&fit=crop&q=80',
    latitude: 9.6745,
    longitude: 80.0294,
    address: 'Point Pedro Road, Nallur, Jaffna',
    rating: 4.8,
    reviewCount: 330,
    averageVisitDurationMinutes: 75,
    entryFee: 0,
  },
];

async function main() {
  const hashedPassword = await bcrypt.hash('password', 10);

  await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      full_name: 'Admin User',
      phone: '1234567890',
      email: 'admin@example.com',
      password: hashedPassword,
    },
  });

  await prisma.role.createMany({
    data: [
      { name: 'ADMIN', description: 'System administrator' },
      { name: 'TRAVELER', description: 'Traveler role' },
      { name: 'VENDOR', description: 'Vendor role' },
      { name: 'USER', description: 'Default user role' },
    ],
    skipDuplicates: true,
  });

  await prisma.travelStyle.createMany({
    data: [
      { name: 'Balanced', description: 'Mix of sightseeing and relaxation' },
      { name: 'Adventure', description: 'Hikes, safaris, and active days' },
      { name: 'Relaxed', description: 'Slow pace and scenic stays' },
      { name: 'Culture', description: 'Heritage sites and local traditions' },
      { name: 'Budget', description: 'Smart value travel' },
      { name: 'Luxury', description: 'Boutique stays and private transfers' },
    ],
    skipDuplicates: true,
  });

  await prisma.vibe.createMany({
    data: [
      { name: 'Explorer', description: 'Discover iconic & hidden spots' },
      { name: 'Scenic', description: 'Mountains, tea country & sunsets' },
      { name: 'Coastal', description: 'Beaches, surf & ocean breeze' },
      { name: 'Heritage', description: 'Ancient cities, forts & temples' },
    ],
    skipDuplicates: true,
  });

  // Seed Districts
  const districtMap = new Map<string, string>();
  for (const d of DISTRICTS) {
    const row = await prisma.district.upsert({
      where: { slug: d.slug },
      update: {
        name: d.name,
        province: d.province,
        centerLatitude: d.centerLatitude,
        centerLongitude: d.centerLongitude,
      },
      create: d,
    });
    districtMap.set(d.slug, row.id);
  }

  // Seed Destinations
  for (const dest of DESTINATIONS) {
    const districtId = districtMap.get(dest.districtSlug);
    if (!districtId) continue;

    await prisma.destination.upsert({
      where: { slug: dest.slug },
      update: {
        name: dest.name,
        description: dest.description,
        coverImage: dest.coverImage,
        latitude: dest.latitude,
        longitude: dest.longitude,
        address: dest.address,
        rating: dest.rating,
        reviewCount: dest.reviewCount,
        averageVisitDurationMinutes: dest.averageVisitDurationMinutes,
        entryFee: dest.entryFee,
        isActive: true,
      },
      create: {
        name: dest.name,
        slug: dest.slug,
        districtId,
        description: dest.description,
        coverImage: dest.coverImage,
        latitude: dest.latitude,
        longitude: dest.longitude,
        address: dest.address,
        rating: dest.rating,
        reviewCount: dest.reviewCount,
        averageVisitDurationMinutes: dest.averageVisitDurationMinutes,
        entryFee: dest.entryFee,
        isActive: true,
        source: 'manual',
      },
    });
  }

  console.log(
    `Seeded ${DISTRICTS.length} districts and ${DESTINATIONS.length} Sri Lanka destinations.`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
