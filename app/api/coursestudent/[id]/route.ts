import { NextResponse } from 'next/server';
import {prisma} from '@/lib/prisma';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const courseStudent = await prisma.courseStudent.findUnique({
      where: { id: params.id },
      include: { student: true, course: true },
    });

    if (!courseStudent) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    return NextResponse.json(courseStudent);
  } catch (error) {
    console.error('Database error:', error);
    return NextResponse.json({ error: 'Error fetching data' }, { status: 500 });
  }
}
