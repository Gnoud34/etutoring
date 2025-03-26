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

export async function POST(req: Request) {
  try {
    const body = await req.json();
    console.log("Received data in API:", body);

    const { name, description, tutorId, studentIds } = body;

    if (!tutorId || !Array.isArray(studentIds)) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const existTutor = await prisma.user.findUnique({
      where: { id: tutorId },
    });

    if (!existTutor) {
      return NextResponse.json({ error: "Tutor doesn't exist" }, { status: 404 });
    }

    const newCourse = await prisma.course.create({
      data: {
        name,
        description,
        tutorId,
        students: {
          create: studentIds.map((studentId: string) => ({
            student: { connect: { id: studentId } },
          })),
        },
      },
    });

    return NextResponse.json(newCourse, { status: 201 });
  } catch (error) {
    console.error("Error creating course:", error);
    return NextResponse.json({ error: "Lỗi khi tạo khóa học" }, { status: 500 });
  }
}
