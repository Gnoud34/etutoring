import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";


export async function GET() {
    try {
        const tutorstudents = await prisma.tutorStudent.findMany({
            include: {
                Tutor: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true
                    }
                },
                Student: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true
                    }
                }
            }
        });
        return NextResponse.json(tutorstudents);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: "Get failed" }, { status: 500 });

    }
}

