import { NextResponse, NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get("id");

    if (userId) {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          fullName: true,
          avatarUrl: true,
          role: true,
          email: true,
          createdAt: true,
          phoneNumber: true,
          address: true,
          dateOfBirth: true,
        },
      });

      if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }

      return NextResponse.json({ users: [user] });
    } else {
      const users = await prisma.user.findMany({
        select: {
          id: true,
          fullName: true,
          avatarUrl: true,
          role: true,
          email: true,
          createdAt: true,
          phoneNumber: true,
          address: true,
          dateOfBirth: true,
        },
      });
      return NextResponse.json({ users });
    }
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json(
      { error: "Failed to fetch users" },
      { status: 500 }
    );
  }
}
