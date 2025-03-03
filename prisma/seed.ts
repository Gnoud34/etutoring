// prisma/seed.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Tạo người dùng mẫu
  const users = [
    {
      fullName: 'Koi the Fish',
      email: 'Koi01@gmail.com',
      role: 'admin',
      username: 'koi01',
      phoneNumber: '12345',
    },
    {
      fullName: 'Ali the Gator',
      email: 'Ali02@gmail.com',
      role: 'user',
      username: 'ali02',
      phoneNumber: '123456',
    },
  ];

  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      create: user,
      update: user,
    });
  }

  console.log('Users seeded successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
