import { NextResponse } from 'next/server';
import prisma  from '@/lib/prisma';

export async function GET(req: Request, { params }: { params: { id: string } }) {
 
    const course = await prisma.course.findUnique({
      where: { id: params.id },
      include: {
        tutor: true,
        students: {
          include: { student: true }, // Lấy thông tin học viên
        },
        schedules: true,
      },
    });

    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    return NextResponse.json(course);
  } 

