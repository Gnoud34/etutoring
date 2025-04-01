import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';


export async function GET() {
    try {
        // Lấy danh sách tutor và tutor-student
        const tutorStudents = await prisma.tutorStudent.findMany({
            include: {
                Student: {
                    select: {
                        fullName: true,
                        email: true,
                    },
                },
                Tutor: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true,
                    },
                },
            },
        });

        const tutors = await prisma.user.findMany({
            where: {
                role: "TUTOR",
            },
            select: {
                id: true,
                fullName: true,
                email: true,
            },
        });

        return NextResponse.json({ tutorStudents, tutors });
    } catch (error) {
        console.error("Error fetching tutor students:", error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}


export async function PUT(req: Request) {
    try {
        const { updates } = await req.json();

        // Kiểm tra và ép kiểu cho dữ liệu 'updates' là một đối tượng với key là tutorStudentId và value là string
        if (typeof updates !== 'object' || updates === null) {
            return NextResponse.json({ error: 'Invalid data format' }, { status: 400 });
        }

        // Kiểm tra từng tutor-student trước khi cập nhật
        const updatePromises = Object.entries(updates).map(async ([tutorStudentId, newTutorId]) => {
            if (typeof tutorStudentId !== 'string' || typeof newTutorId !== 'string') {
                return { error: 'Invalid tutorStudentId or tutorId format' };
            }

            const tutorStudent = await prisma.tutorStudent.findUnique({
                where: { id: tutorStudentId },
            });

            if (!tutorStudent) {
                return { error: `TutorStudent with id ${tutorStudentId} not found` };
            }

            // Cập nhật tutor-student
            await prisma.tutorStudent.update({
                where: { id: tutorStudentId },
                data: { tutorId: newTutorId },
            });

            return { success: true };
        });

        const results = await Promise.all(updatePromises);

        // Kiểm tra xem có lỗi trong quá trình cập nhật không
        const errors = results.filter(result => result.error);
        if (errors.length > 0) {
            return NextResponse.json({ error: errors }, { status: 400 });
        }

        return NextResponse.json({ message: 'Successfully updated tutor-student assignments' });
    } catch (error) {
        console.error("Error updating tutor-student:", error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

