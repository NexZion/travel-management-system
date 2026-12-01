
import { PrismaClient } from '@prisma/client';
import { PasswordUtil } from '../src/modules/auth/utils/password.util';

import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({
  adapter,
});

async function main() {
  const hashedPassword = await PasswordUtil.hashPassword('password');

  await prisma.user.create({
    data: {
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
  });
