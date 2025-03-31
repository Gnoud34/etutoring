import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // console.log("Clearing database...");
  // await prisma.schedule.deleteMany();
  // await prisma.tutorStudent.deleteMany();
  // await prisma.blog.deleteMany();
  // await prisma.user.deleteMany();

  // console.log("Seeding database...");

  // Hash mật khẩu mặc định
  const passwordHash = await hash("password123", 10);

  // Tạo 3 giáo viên
  const tutors = [];
  for (const tutorData of [
    {
      fullName: "Anh Long",
      email: "tutor1@example.com",
      password: passwordHash,
      role: "TUTOR",
    },
    {
      fullName: "Quân Đỗ",
      email: "tutor2@example.com",
      password: passwordHash,
      role: "TUTOR",
    },
    {
      fullName: "Giang Nguyễn",
      email: "tutor3@example.com",
      password: passwordHash,
      role: "TUTOR",
    },
  ]) {
    tutors.push(await prisma.user.create({ data: tutorData }));
  }

  // Tạo 10 học sinh
  const students = [];
  for (let i = 0; i < 10; i++) {
    students.push(
      await prisma.user.create({
        data: {
          fullName: `Student ${i + 1}`,
          email: `student${i + 1}@example.com`,
          password: passwordHash,
          role: "STUDENT",
        },
      })
    );
  }

  // Tạo quan hệ Tutor - Student, mỗi học sinh có ít nhất 1 giáo viên
  for (const student of students) {
    const tutor = tutors[Math.floor(Math.random() * tutors.length)];
    const tutorStudent = await prisma.tutorStudent.create({
      data: {
        tutorId: tutor.id,
        studentId: student.id,
      },
    });

    // Mỗi cặp có ít nhất 2 lịch học
    for (let i = 0; i < 2; i++) {
      await prisma.schedule.create({
        data: {
          tutorStudentId: tutorStudent.id,
          startTime: new Date(Date.now() + (i + 1) * 86400000), // Lịch vào ngày tiếp theo
          endTime: new Date(Date.now() + (i + 1) * 86400000 + 7200000),
        },
      });
    }
  }

  // Tạo 2 bài blog
  await prisma.blog.create({
    data: {
      title: "Làm thế nào để học hiệu quả?",
      content: "Hướng dẫn cách học tốt...",
      authorId: tutors[0].id,
    },
  });

  await prisma.blog.create({
    data: {
      title: "Kinh nghiệm giảng dạy trực tuyến",
      content: "Chia sẻ về việc dạy online...",
      authorId: tutors[1].id,
    },
  });

  console.log("Seeding hoàn tất.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
