// File: app/api/me/route.ts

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
    // Khối try...catch này QUAN TRỌNG để xử lý token không hợp lệ/hết hạn -> trả về 401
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
        email: true,
        role: true,
        avatarUrl: true,
      },
    });

    if (!user) {
      // Không log lỗi ở đây nữa, nhưng vẫn bắt lỗi và trả về 401
      return NextResponse.json(
        { message: "Người dùng không tồn tại." },
        { status: 401 }
      );
    }

    // Trả về thành công nếu mọi thứ ổn
    return NextResponse.json(user, { status: 200 });
  } catch {
    return NextResponse.json(
      { message: "Đã xảy ra lỗi không mong muốn." },
      { status: 500 }
    );
  } finally {
    // Bỏ .catch() ở đây theo yêu cầu, lỗi disconnect (nếu có) sẽ không được log
    await prisma.$disconnect();
  }
}
