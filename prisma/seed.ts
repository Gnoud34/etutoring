import { PrismaClient } from "@prisma/client";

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
      avatarUrl: "/faceSample.png", // Sửa lại đường dẫn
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
      avatarUrl: "/faceSample.png", // Sửa lại đường dẫn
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
      avatarUrl: "/faceSample.png", // Sửa lại đường dẫn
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

  // Đăng ký sinh viên vào khóa học
  await prisma.courseStudent.create({
    data: {
      studentId: student1.id,
      courseId: course1.id,
    },
  });

  await prisma.courseStudent.create({
    data: {
      studentId: student2.id,
      courseId: course1.id,
    },
  });

  await prisma.courseStudent.create({
    data: {
      studentId: student3.id,
      courseId: course2.id,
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
