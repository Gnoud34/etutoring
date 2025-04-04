import { type NextRequest, NextResponse } from "next/server";
import {prisma} from "@/lib/prisma";

// Lấy thông tin sinh viên theo ID
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: "Missing student ID" }, { status: 400 });
    }

    console.log("Fetching student with ID:", id); // Debug ID nhận được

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
      },
    });

    console.log("Student found:", student); // Debug dữ liệu từ database

    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }


    return NextResponse.json({
      ...student,
      dateOfBirth: student.dateOfBirth ? student.dateOfBirth.toISOString().split("T")[0] : null,
    });

  } catch (error) {
    console.error("Database error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
