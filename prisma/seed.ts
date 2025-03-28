/* eslint-disable @typescript-eslint/no-unused-vars */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Xóa dữ liệu cũ
  await prisma.courseStudent.deleteMany();
  await prisma.course.deleteMany();
  await prisma.user.deleteMany();

  // Tạo Tutors
  const tutor1 = await prisma.user.create({
    data: {
      username: "tutor1",
      fullName: "Tran Long",
      email: "tutor1@example.com",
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
      fullName: "Nguyen Mai",
      email: "tutor3@example.com",
      role: "TUTOR",
      gender: "Male",
      dateOfBirth: new Date("1978-04-11"),
      phoneNumber: "34567899",
      address: "123 Le Lai Street",
      avatarUrl: "/faceSample.png",
    },
  });

  const tutor4 = await prisma.user.create({
    data: {
      username: "tutor4",
      fullName: "Le Thi Mai",
      email: "tutor4@example.com",
      role: "TUTOR",
      gender: "Female",
      dateOfBirth: new Date("1990-02-17"),
      phoneNumber: "98765432",
      address: "456 Tan Son Street",
      avatarUrl: "/faceSample.png",
    },
  });

  const tutor5 = await prisma.user.create({
    data: {
      username: "tutor5",
      fullName: "Hoang Nam",
      email: "tutor5@example.com",
      role: "TUTOR",
      gender: "Male",
      dateOfBirth: new Date("1982-11-25"),
      phoneNumber: "12378945",
      address: "789 Hong Bang Road",
      avatarUrl: "/faceSample.png",
    },
  });

  // Tạo Students

  const student1 = await prisma.user.create({
    data: {
      username: "student1",
      fullName: "Duong Nguyen",
      email: "student1@example.com",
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
      fullName: "Minh Tuan",
      email: "student4@example.com",
      role: "STUDENT",
      gender: "Male",
      dateOfBirth: new Date("2001-10-18"),
      phoneNumber: "98765432",
      address: "987 Nguyen Trai",
      avatarUrl: "/faceSample.png",
    },
  });

  const student5 = await prisma.user.create({
    data: {
      username: "student5",
      fullName: "Mai Lan",
      email: "student5@example.com",
      role: "STUDENT",
      gender: "Female",
      dateOfBirth: new Date("2000-05-10"),
      phoneNumber: "23456789",
      address: "654 Kim Ma",
      avatarUrl: "/faceSample.png",
    },
  });

  const student6 = await prisma.user.create({
    data: {
      username: "student6",
      fullName: "Thi Mai",
      email: "student6@example.com",
      role: "STUDENT",
      gender: "Female",
      dateOfBirth: new Date("2002-03-12"),
      phoneNumber: "34567890",
      address: "321 Le Lai",
      avatarUrl: "/faceSample.png",
    },
  });

  const student7 = await prisma.user.create({
    data: {
      username: "student7",
      fullName: "Ngoc Lan",
      email: "student7@example.com",
      role: "STUDENT",
      gender: "Female",
      dateOfBirth: new Date("2002-12-20"),
      phoneNumber: "45678901",
      address: "789 Nguyen Kiem",
      avatarUrl: "/faceSample.png",
    },
  });

  const student8 = await prisma.user.create({
    data: {
      username: "student8",
      fullName: "Thanh Son",
      email: "student8@example.com",
      role: "STUDENT",
      gender: "Male",
      dateOfBirth: new Date("2001-11-05"),
      phoneNumber: "56789012",
      address: "456 Hai Ba Trung",
      avatarUrl: "/faceSample.png",
    },
  });

  const student9 = await prisma.user.create({
    data: {
      username: "student9",
      fullName: "Trang Bich",
      email: "student9@example.com",
      role: "STUDENT",
      gender: "Female",
      dateOfBirth: new Date("2003-04-22"),
      phoneNumber: "67890123",
      address: "123 Mai Hac De",
      avatarUrl: "/faceSample.png",
    },
  });

  const student10 = await prisma.user.create({
    data: {
      username: "student10",
      fullName: "Linh Hoa",
      email: "student10@example.com",
      role: "STUDENT",
      gender: "Female",
      dateOfBirth: new Date("2000-07-14"),
      phoneNumber: "78901234",
      address: "567 Hoang Hoa Tham",
      avatarUrl: "/faceSample.png",
    },
  });



  // Tạo Courses
  const course1 = await prisma.course.create({
    data: {
      name: "Math101",
      description: "Math fundamental.",
      tutorId: tutor1.id,
    },
  });

  const course2 = await prisma.course.create({
    data: {
      name: "Phys101",
      description: "Physics fundamental.",
      tutorId: tutor2.id,
    },
  });

  await prisma.courseStudent.create({
    data: {
      student: { connect: { id: student1.id } },
      course: { connect: { id: course1.id } },
    },
  });
  //   // Đăng ký sinh viên vào khóa học
  //   const enrollments = [
  //     { studentId: student1?.id, courseId: course1.id },
  //     { studentId: student2?.id, courseId: course1.id },
  //     { studentId: student3?.id, courseId: course2.id },
  //   ].map((enrollment) => ({
  //     ...enrollment,
  //     enrolledAt: new Date(),
  //   }));

  //   await prisma.courseStudent.createMany({ data: enrollments });

  //   console.log("Seeding completed!");
  // }

  main()
    .catch((e) => {
      console.error(e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}