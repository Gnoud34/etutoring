// prisma/seed.ts

import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🧹 Clearing database...");
  await prisma.schedule.deleteMany();
  await prisma.tutorStudent.deleteMany();
  await prisma.comment.deleteMany(); // Xóa comment trước blog/user
  await prisma.document.deleteMany(); // Xóa document trước user
  await prisma.blog.deleteMany(); // Xóa blog trước user (nếu comment phụ thuộc blog)
  await prisma.message.deleteMany(); // Xóa message trước user (nếu chưa có)
  await prisma.session.deleteMany(); // Xóa session trước user (nếu chưa có)
  await prisma.user.deleteMany();
  console.log("🗑️ Database cleared.");

  console.log("🌱 Seeding database...");

  // Hash mật khẩu mặc định
  const passwordHash = await hash("Hanoi@2016", 10);
  const defaultAvatarUrl =
    "https://supabase.digii.vn/storage/v1/object/public/image/default_avatar.jpeg";
  const adminAvatarUrl =
    "https://supabase.digii.vn/storage/v1/object/public/image/hong%20xiem.jpg";

  // --- TẠO TÀI KHOẢN ADMIN ---
  console.log("👤 Creating ADMIN user...");
  try {
    const adminUser = await prisma.user.create({
      data: {
        fullName: "Admin Etutoring (Hồng Xiêm)",
        username: "hongxiem",
        email: "admin@tutorpro.vn",
        password: passwordHash,
        role: "ADMIN",
        avatarUrl: adminAvatarUrl,
        gender: "Male",
        dateOfBirth: new Date("1991-01-01"),
        phoneNumber: "0123456789",
        address: "Số 2 Phạm Văn Bạch",
      },
    });
    console.log(
      `✅ Created ADMIN user: ${adminUser.email} (ID: ${adminUser.id})`
    );
  } catch (error) {
    console.error("❌ Failed to create ADMIN user:", error);
  }

  // --- TẠO GIÁO VIÊN ---
  console.log("👥 Creating TUTOR users...");
  const tutors = [];
  try {
    for (const tutorData of [
      {
        fullName: "Long Trần",
        username: "tutor1",
        email: "tutor1@tutorpro.vn",
        password: passwordHash,
        role: "TUTOR",
        gender: "Male",
        dateOfBirth: new Date("1980-01-01"),
        phoneNumber: "0123456789",
        address: "123 Tutor Street",
        avatarUrl: "https://avatars.githubusercontent.com/u/55429399?v=4",
      },
      {
        fullName: "Quân Đỗ",
        username: "tutor2",
        email: "tutor2@tutorpro.vn",
        password: passwordHash,
        role: "TUTOR",
        gender: "Female",
        dateOfBirth: new Date("1985-05-15"),
        phoneNumber: "0987654321",
        address: "456 Tutor Lane",
        avatarUrl: defaultAvatarUrl, // Dùng avatar mặc định
      },
      {
        fullName: "Giang Nguyễn",
        username: "tutor3",
        email: "tutor3@tutorpro.vn",
        password: passwordHash,
        role: "TUTOR",
        gender: "Male",
        dateOfBirth: new Date("1990-10-20"),
        phoneNumber: "0112233445",
        address: "789 Tutor Ave",
        avatarUrl: defaultAvatarUrl, // Dùng avatar mặc định
      },
    ]) {
      tutors.push(await prisma.user.create({ data: tutorData }));
    }
    console.log(`✅ Created ${tutors.length} TUTOR users.`);
  } catch (error) {
    console.error("❌ Failed to create TUTOR users:", error);
  }

  // --- TẠO HỌC SINH ---
  console.log("🎓 Creating STUDENT users...");
  const students = [];
  try {
    for (let i = 0; i < 10; i++) {
      students.push(
        await prisma.user.create({
          data: {
            fullName: `Student ${i + 1}`,
            username: `student${i + 1}`,
            email: `student${i + 1}@etutoring.vn`,
            password: passwordHash,
            role: "STUDENT",
            gender: i % 2 === 0 ? "Male" : "Female",
            dateOfBirth: new Date(`2000-${(i % 12) + 1}-15`),
            phoneNumber: `01234567${90 + i}`,
            address: `Student Address ${i + 1}`,
            avatarUrl: defaultAvatarUrl, // Dùng avatar mặc định
          },
        })
      );
    }
    console.log(`✅ Created ${students.length} STUDENT users.`);
  } catch (error) {
    console.error("❌ Failed to create STUDENT users:", error);
  }

  // --- TẠO QUAN HỆ TUTOR-STUDENT VÀ LỊCH HỌC ---
  if (tutors.length > 0 && students.length > 0) {
    console.log("🔗 Creating Tutor-Student relationships and schedules...");
    try {
      for (const student of students) {
        // Chọn ngẫu nhiên 1 tutor cho mỗi student
        const tutor = tutors[Math.floor(Math.random() * tutors.length)];
        const tutorStudent = await prisma.tutorStudent.create({
          data: {
            tutorId: tutor.id,
            studentId: student.id,
          },
        });

        // Tạo ít nhất 2 lịch học ví dụ cho mỗi cặp
        for (let i = 0; i < 2; i++) {
          // Tạo link Google Meet giả định (bạn sẽ cần logic tạo link thật ở đây)
          const exampleMeetUrl = `https://meet.google.com/lookup/example${tutorStudent.id}${i}`;
          await prisma.schedule.create({
            data: {
              tutorStudentId: tutorStudent.id,
              startTime: new Date(
                Date.now() + (i + 1) * 86400000 + i * 3600000
              ), // Ngày 1, Ngày 2...
              endTime: new Date(
                Date.now() + (i + 1) * 86400000 + (i + 2) * 3600000
              ), // Thời gian kết thúc sau 2 giờ
              meetingUrl: exampleMeetUrl, // <<< Thêm link Google Meet vào đây
              note: `Buổi học ${i + 1} cho ${student.fullName} và ${
                tutor.fullName
              }`,
            },
          });
        }
      }
      console.log(`✅ Created relationships and schedules.`);
    } catch (error) {
      console.error("❌ Failed to create relationships/schedules:", error);
    }
  } else {
    console.warn(
      "⚠️ Skipping relationship/schedule creation due to missing tutors or students."
    );
  }

  // --- TẠO BÀI BLOG ---
  if (tutors.length > 0) {
    console.log("📝 Creating Blog posts...");
    try {
      await prisma.blog.create({
        data: {
          title: "Làm thế nào để học hiệu quả?",
          content:
            "Đây là nội dung chi tiết về cách học hiệu quả, bao gồm các phương pháp như Pomodoro, Feynman, và cách ghi chú hiệu quả. Luôn giữ tinh thần tích cực và tìm kiếm sự giúp đỡ khi cần thiết.",
          authorId: tutors[0].id,
          // imageUrl: "..."
        },
      });

      await prisma.blog.create({
        data: {
          title: "Kinh nghiệm giảng dạy trực tuyến",
          content:
            "Chia sẻ những kinh nghiệm thực tế khi giảng dạy online, từ việc chuẩn bị bài giảng, sử dụng công cụ hỗ trợ, đến cách tương tác và duy trì sự tập trung cho học viên trong môi trường ảo.",
          authorId: tutors[1].id,
        },
      });
      console.log(`✅ Created blog posts.`);
    } catch (error) {
      console.error("❌ Failed to create blog posts:", error);
      // throw error;
    }
  } else {
    console.warn("⚠️ Skipping blog creation due to missing tutors.");
  }

  console.log("🎉 Seeding finished successfully!");
}

main()
  .catch(async (e) => {
    console.error("❌ Seeding script failed:", e);
    await prisma.$disconnect();
    process.exit(1);
  })
  .finally(async () => {
    console.log("🔌 Disconnecting Prisma client...");
    await prisma.$disconnect();
  });
