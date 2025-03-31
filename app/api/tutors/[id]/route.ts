import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";



export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
    try {
        const { id } = await params;
        if (!id) {
            return NextResponse.json({ error: "Missing turtor ID" }, { status: 400 });
        }
        console.log("Fetching tutor with ID: ", id);

        const tutor = await prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                fullName: true,
                gender: true,
                address: true,
                dateOfBirth: true,
                phoneNumber: true,
                email: true,
                avatarUrl: true,
                students: {
                    select: {
                        id: true,
                        Student: {
                            select: {
                                id: true,
                                fullName: true,
                                email: true,
                            }
                        }
                    }
                }
            },
        });

        console.log("Tutor: ", tutor);

        if (!tutor) {
            return NextResponse.json({ error: 'Tutor not found' }, { status: 404 });
        }



        return NextResponse.json({
            ...tutor,
            students: tutor.students.map((ts) => ({
                id: ts.id,
                studentId: ts.Student.id,
                fullName: ts.Student.fullName,
                email: ts.Student.email,
            })),
            dateOfBirth: tutor.dateOfBirth ? tutor.dateOfBirth.toISOString().split("T")[0] : null,
        });

    } catch (error) {
        console.error("Database error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });

    }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
    try {
        await prisma.course.delete({ where: { id: params.id } });
        return NextResponse.json({ message: "Delete succesful" });
    } catch (error) {
        console.error("Internal Server Error:", error);
        return NextResponse.json({ error: "Error delete course" }, { status: 500 });
    }
}