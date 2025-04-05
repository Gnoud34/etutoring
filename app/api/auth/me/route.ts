import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();

interface JwtPayload {
  userId: string;
  username: string;
  email: string;
  role: string;
  iat: number;
  exp: number;
}

export async function GET() {
  const JWT_SECRET = process.env.JWT_SECRET;

  try {
    const cookieStore = cookies();
    const tokenCookie = (await cookieStore).get("session_token");

    if (!tokenCookie?.value) {
      return NextResponse.json({ message: "Chưa xác thực." }, { status: 401 });
    }

    const token = tokenCookie.value;

    let payload: JwtPayload;
    try {
      payload = jwt.verify(token, JWT_SECRET as string) as JwtPayload;
    } catch {
      return NextResponse.json(
        { message: "Phiên đăng nhập không hợp lệ hoặc đã hết hạn." },
        { status: 401 }
      );
    }

    const userId = payload.userId;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        fullName: true,
        phoneNumber: true,
        address: true,
        dateOfBirth: true,
        createdAt: true,
        email: true,
        role: true,
        avatarUrl: true,
        gender: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { message: "Người dùng không tồn tại." },
        { status: 401 }
      );
    }

    return NextResponse.json(user, { status: 200 });
  } catch {
    return NextResponse.json(
      { message: "Đã xảy ra lỗi không mong muốn." },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
