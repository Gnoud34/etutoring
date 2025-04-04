import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  const students = await prisma.user.findMany({
    where: { role: "STUDENT" },
    select: {
      id: true,
      fullName: true,
      gender: true,
      dateOfBirth: true,
      phoneNumber: true,
      email: true,
      address: true,
      createdAt: true,
      avatarUrl: true,
    },
  });
  return NextResponse.json(students);
}
