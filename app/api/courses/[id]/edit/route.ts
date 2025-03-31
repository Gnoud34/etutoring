import { NextRequest, NextResponse } from "next/server";
import {prisma} from "@/lib/prisma";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    // Await params để đảm bảo id được lấy đúng
    const { id } = await params;

    if (!id) {
      return NextResponse.json({ error: "Missing course ID" }, { status: 400 });
    }

    const body = await req.json();
    const { name, description, studentIds, tutorId } = body;

    const updatedCourse = await prisma.course.update({
      where: { id },
      data: {
        name,
        description,
        tutorId: tutorId || null,
        students: {
          set: studentIds.map((studentId: string) => ({ id: studentId })),
        },
      },
      include: {
        tutor: true,
        students: {
          include: { student: true },
        },
      },
    });

    return NextResponse.json(updatedCourse);
  } catch (error) {
    console.error("Error updating course:", error);
    return NextResponse.json({ error: "Error updating course" }, { status: 500 });
  }
}
