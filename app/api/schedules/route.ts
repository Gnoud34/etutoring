import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// API GET để lấy danh sách Schedule
export async function GET() {
  try {
    const schedules = await prisma.schedule.findMany({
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
