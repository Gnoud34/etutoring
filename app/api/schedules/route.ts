import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// // API GET để lấy danh sách Schedule
// export async function GET() {
//   try {
//     const schedules = await prisma.schedule.findMany({
//       include: {
//         tutorStudent: {
//           include: {
//             Student: { select: { fullName: true, email: true } },
//             Tutor: { select: { fullName: true, email: true } },
//           },
//         },
//       },
//       orderBy: { startTime: "asc" },
//     });

//     return NextResponse.json({ schedules });
//   } catch (error) {
//     console.error("Error fetching schedules:", error);
//     return NextResponse.json({ error: "Internal server error" }, { status: 500 });
//   }
// }

export async function GET(req: Request) {
    try {
      const { searchParams } = new URL(req.url);
      const tutorId = searchParams.get("tutorId");
      const studentId = searchParams.get("studentId");
  
      const whereCondition: Record<string, unknown> = {};
  
      if (tutorId) whereCondition["tutorStudent"] = { tutorId };
      if (studentId) whereCondition["tutorStudent"] = { studentId };
  
      const schedules = await prisma.schedule.findMany({
        where: whereCondition,
        include: {
          tutorStudent: {
            include: {
              Student: { select: { fullName: true, email: true } },
              Tutor: { select: { fullName: true, email: true } },
            },
          },
        },
        orderBy: { startTime: "asc" },
      });
  
      return NextResponse.json({ schedules });
    } catch (error) {
      console.error("Error fetching schedules:", error);
      return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
  }
  