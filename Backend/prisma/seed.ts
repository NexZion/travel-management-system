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
      {
        name: 'ADMIN',
        description: 'System administrator',
      },
      {
        name: 'TRAVELER',
        description: 'Traveler role',
      },
      {
        name: 'VENDOR',
        description: 'Vendor role',
      },
      {
        name: 'USER',
        description: 'Default user role',
      },
    ],
    skipDuplicates: true,
  });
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
