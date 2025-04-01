import { NextRequest, NextResponse } from 'next/server';
import {prisma} from '@/lib/prisma';

// export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
//   try {
//     // Await params to resolve it
//     const { id } = await params;

//     if (!id) {
//       return NextResponse.json({ error: 'Missing course ID' }, { status: 400 });
//     }

//     const course = await prisma.course.findUnique({
//       where: { id },
//       include: {
//         tutor: true,
//         students: {
//           include: { student: true },
//         },
//         schedules: true,
//       },
//     });

//     if (!course) {
//       return NextResponse.json({ error: 'Course not found' }, { status: 404 });
//     }

//     return NextResponse.json(course);
//   } catch (error) {
//     console.error('Database error:', error);
//     return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
//   }
// }



export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = await params;

    const course = await prisma.course.findUnique({
      where: { id },
      include: {
        tutor: true,
        students: {
          include: { student: true },
        },
        schedules: true,
      },
    });

    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    return NextResponse.json(course);
  } catch (error) {
    console.error('[COURSE_DETAILS]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}



//update course info


export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;

    if (!id) {
      return NextResponse.json({ error: "Missing course ID" }, { status: 400 });
    }

    const { name, description, tutorId, studentIds } = await req.json();

    const updatedCourse = await prisma.course.update({
      where: { id },
      data: {
        name,
        description,
        tutor: tutorId ? { connect: { id: tutorId } } : { disconnect: true },
        students: {
          deleteMany: {}, // Xóa tất cả các học sinh hiện tại
          create: studentIds.map((studentId: string) => ({
            student: {
              connect: { id: studentId }
            }
          }))
        },
      },
      include: {
        tutor: true,
        students: {
          include: { student: true }
        }
      }
    });

    return NextResponse.json(updatedCourse);
  } catch (error) {
    console.error("Error updating course:", error);
    return NextResponse.json({ error: "Error updating course" }, { status: 500 });
  }
}

// delete course

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    // Đảm bảo await params trước khi sử dụng
    const { id } = await params;

    if (!id) {
      return NextResponse.json({ error: "Need course ID" }, { status: 400 });
    }

    // Xóa khóa học
    await prisma.course.delete({ where: { id } });

    return NextResponse.json({ message: "Xóa course thành công" });
  } catch (error) {
    console.error('Database error:', error);
    return NextResponse.json({ error: "Lỗi khi xóa khóa học" }, { status: 500 });
  }
}


