import { NextResponse } from 'next/server';
import  prisma  from '@/lib/prisma'; // Prisma Client

export async function GET() {
  try {
    const courseStudents = await prisma.courseStudent.findMany({
      include: { student: true, course: true },
    });
    return NextResponse.json(courseStudents);
  } catch (error) {
    console.error("failed to get course students", error);
    return NextResponse.json({ error: 'Failed to fetch CourseStudents' }, { status: 500 });
  }
}