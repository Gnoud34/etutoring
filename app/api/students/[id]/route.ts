import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: "Missing student ID" }, { status: 400 });
    }

    console.log("Fetching student with ID:", id);

    const student = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        fullName: true,
        avatarUrl: true,  
        gender: true,
        address: true,
        dateOfBirth: true,
        phoneNumber: true,
        tutors: { 
          select: {
            id: true,
            Tutor: { 
              select: {
                fullName: true,
              },
            },
            Schedule: { 
              select: {
                id: true,
                startTime: true,
                endTime: true,
                attendance: true,
                note: true,
              },
            },
          },
        },
      },
    });
    
    

    console.log("Student found:", student);

    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }


    const schedules = student.tutors.flatMap((ts) => ts.Schedule.map((sch) => ({
      id: sch.id,
      tutorName: ts.Tutor.fullName,
      startTime: sch.startTime.toISOString(),
      endTime: sch.endTime.toISOString(),
      attendance: sch.attendance,
      note: sch.note,
    })));

    return NextResponse.json({
      ...student,
      dateOfBirth: student.dateOfBirth ? student.dateOfBirth.toISOString().split("T")[0] : null,
      schedules, 
    });

  } catch (error) {
    console.error("Database error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
