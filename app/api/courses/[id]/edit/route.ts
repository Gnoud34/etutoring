import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { name, description, studentIds, tutorId, newStudentsEmails } = await req.json();

    // Create new students if they don't exist
    const newStudents = newStudentsEmails
    ? await Promise.all(
        newStudentsEmails.map(async (email: string) => {
          // Check if student already exists
          const existingStudent = await prisma.user.findUnique({ where: { email } });
          if (!existingStudent) {
            return prisma.user.create({
              data: { 
                email, 
                fullName: email,  // Create new student with email as full name
                role: "student"   // Default role for new users
              },
            });
          }
          return existingStudent;
        })
      )
    : [];
  

    // Merge existing and new students
    const allStudentIds = [...studentIds, ...newStudents.map((student) => student.id)];

    const updatedCourse = await prisma.course.update({
      where: { id: params.id },
      data: {
        name,
        description,
        tutor: tutorId ? { connect: { id: tutorId } } : { disconnect: true }, // Update tutor
        students: {
          // Remove all existing students and add new list
          set: allStudentIds.map((studentId: string) => ({
            id: studentId,
          })),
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
