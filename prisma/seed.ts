import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Xóa dữ liệu cũ
  await prisma.user.deleteMany();
  await prisma.course.deleteMany();

  // Tạo hashed password
  const hashedPassword = await bcrypt.hash("Hanoi@2016", 10);

  // Tạo Tutors
  const tutor1 = await prisma.user.create({
    data: {
      username: "tutor1",
      fullName: "Tran Long",
      email: "tutor1@example.com",
      password: hashedPassword,
      role: "TUTOR",
      gender: "Male",
      dateOfBirth: new Date("1980-05-15"),
      phoneNumber: "34567788",
      address: "123 Ngo Quyen Lane",
      avatarUrl: "/faceSample.png",
    },
  });

  const tutor2 = await prisma.user.create({
    data: {
      username: "tutor2",
      fullName: "Tran Binh",
      email: "tutor2@example.com",
      password: hashedPassword,
      role: "TUTOR",
      gender: "Female",
      dateOfBirth: new Date("1985-08-20"),
      phoneNumber: "01234567",
      address: "789 Duong Dinh Nghe Street",
      avatarUrl: "/faceSample.png",
    },
  });

  const tutor3 = await prisma.user.create({
    data: {
      username: "tutor3",
      fullName: "Le Chan",
      email: "tutor3@example.com",
      password: hashedPassword,
      role: "TUTOR",
      gender: "Female",
      dateOfBirth: new Date("1975-07-20"),
      phoneNumber: "0345678912",
      address: "Da Nang, Vietnam",
      avatarUrl: "/faceSample.png",
    },
  });

  // Tạo Students
  const student1 = await prisma.user.create({
    data: {
      username: "student1",
      fullName: "Duong Nguyen",
      email: "student1@example.com",
      password: hashedPassword,
      role: "STUDENT",
      gender: "Male",
      dateOfBirth: new Date("2002-09-25"),
      phoneNumber: "12345678",
      address: "456 Lang Road",
      avatarUrl: "/faceSample.png",
    },
  });

  const student2 = await prisma.user.create({
    data: {
      username: "student2",
      fullName: "Tien Nguyen",
      email: "student2@example.com",
      password: hashedPassword,
      role: "STUDENT",
      gender: "Male",
      dateOfBirth: new Date("2003-07-15"),
      phoneNumber: "3452012",
      address: "321 Hao Nam Street",
      avatarUrl: "/faceSample.png",
    },
  });

  const student3 = await prisma.user.create({
    data: {
      username: "student3",
      fullName: "Duc Vu",
      email: "student3@example.com",
      password: hashedPassword,
      role: "STUDENT",
      gender: "Female",
      dateOfBirth: new Date("2003-12-05"),
      phoneNumber: "4567823",
      address: "567 Vu Tu",
      avatarUrl: "/faceSample.png",
    },
  });

  const student4 = await prisma.user.create({
    data: {
      username: "student4",
      fullName: "Le Minh",
      email: "student4@example.com",
      password: hashedPassword,
      role: "STUDENT",
      gender: "Female",
      dateOfBirth: new Date("1999-09-25"),
      phoneNumber: "0945678901",
      address: "Can Tho, Vietnam",
      avatarUrl: "/faceSample.png",
    },
  });

  const student5 = await prisma.user.create({
    data: {
      username: "student5",
      fullName: "Hoang Nam",
      email: "student5@example.com",
      password: hashedPassword,
      role: "STUDENT",
      gender: "Male",
      dateOfBirth: new Date("2003-11-30"),
      phoneNumber: "0956789012",
      address: "Hai Phong, Vietnam",
      avatarUrl: "/faceSample.png",
    },
  });

  const student6 = await prisma.user.create({
    data: {
      username: "student6",
      fullName: "Dang Khoa",
      email: "student6@example.com",
      password: hashedPassword,
      role: "STUDENT",
      gender: "Male",
      dateOfBirth: new Date("2001-04-10"),
      phoneNumber: "0967890123",
      address: "Nha Trang, Vietnam",
      avatarUrl: "/faceSample.png",
    },
  });

  const student7 = await prisma.user.create({
    data: {
      username: "student7",
      fullName: "Vo Hoa",
      email: "student7@example.com",
      password: hashedPassword,
      role: "STUDENT",
      gender: "Female",
      dateOfBirth: new Date("2000-07-05"),
      phoneNumber: "0978901234",
      address: "Da Lat, Vietnam",
      avatarUrl: "/faceSample.png",
    },
  });

  const student8 = await prisma.user.create({
    data: {
      username: "student8",
      fullName: "Bui Hieu",
      email: "student8@example.com",
      password: hashedPassword,
      role: "STUDENT",
      gender: "Male",
      dateOfBirth: new Date("1998-12-20"),
      phoneNumber: "0989012345",
      address: "Vung Tau, Vietnam",
      avatarUrl: "/faceSample.png",
    },
  });

  // Tạo Courses và thêm học viên
  const course1 = await prisma.course.create({
    data: {
      name: "Math101",
      description: "Math fundamental.",
      tutorId: tutor1.id,
      students: {
        connect: [
          { id: student1.id },
          { id: student2.id },
          { id: student5.id },
        ],
      },
    },
  });

  const course2 = await prisma.course.create({
    data: {
      name: "Phys101",
      description: "Physics fundamental.",
      tutorId: tutor2.id,
      students: {
        connect: [
          { id: student3.id },
          { id: student4.id },
          { id: student6.id },
          { id: student7.id },
        ],
      },
    },
  });

  const course3 = await prisma.course.create({
    data: {
      name: "Chem101",
      description: "Chemistry fundamental.",
      tutorId: tutor3.id,
      students: {
        connect: [
          { id: student8.id },
          { id: student1.id },
          { id: student3.id },
        ],
      },
    },
  });

  console.log("Seeding completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
