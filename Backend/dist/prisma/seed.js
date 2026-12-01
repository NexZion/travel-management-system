"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const password_util_1 = require("../src/modules/auth/utils/password.util");
const adapter_pg_1 = require("@prisma/adapter-pg");
const pg_1 = require("pg");
const pool = new pg_1.Pool({
    connectionString: process.env.DATABASE_URL,
});
const adapter = new adapter_pg_1.PrismaPg(pool);
const prisma = new client_1.PrismaClient({
    adapter,
});
async function main() {
    const hashedPassword = await password_util_1.PasswordUtil.hashPassword('password');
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
//# sourceMappingURL=seed.js.map