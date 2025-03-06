import { NextResponse } from "next/server";
import prisma from "@/lib/prisma"; // Đảm bảo đã import Prisma Client

export async function GET() {
  try {
    const courses = await prisma.course.findMany({
      include: {
        tutor: true,
        students: true, 
        schedules: true, 
      },
    });

    return NextResponse.json(courses, { status: 200 });
  } catch (error) {
    console.error("Error fetching course:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
