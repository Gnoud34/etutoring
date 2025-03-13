import prisma from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";



export async function GET (req: NextRequest, {params} : {params: {id: string }}) {
    try {
        const {id} = await params;
        if(!id) {
            return NextResponse.json({error : "Missing turtor ID"}, {status:400});
        }
        console.log("Fetching tutor with ID: ", id);

        const tutor = await prisma.user.findUnique({
            where: {id},
            select: {
                id: true,
                fullName: true,
                gender: true,
                address: true,
                dateOfBirth: true,
                phoneNumber: true,
            },
        });

        console.log("Tutor: ", tutor);

        if (!tutor){
            return NextResponse.json({error: 'Tutor not found'}, {status: 404});
        }

        return NextResponse.json({
            ...tutor,
            dateOfBirth: tutor.dateOfBirth ? tutor.dateOfBirth.toISOString().split("T")[0] : null,
          });

    }catch(error){
        console.error("Database error:",error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });

    }
}