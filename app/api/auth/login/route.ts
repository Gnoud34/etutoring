import { type NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs'; 
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';

const prisma = new PrismaClient();

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN_STR = process.env.JWT_EXPIRES_IN;

let JWT_EXPIRES_IN_SECONDS: number | undefined;

if (!JWT_SECRET) {
  console.error("\nFATAL ERROR: Biến môi trường JWT_SECRET chưa được định nghĩa.\n");
}

if (!JWT_EXPIRES_IN_STR) {
  console.error("\nFATAL ERROR: Biến môi trường JWT_EXPIRES_IN chưa được định nghĩa.\n");
} else {
  JWT_EXPIRES_IN_SECONDS = Number.parseInt(JWT_EXPIRES_IN_STR, 10);
  if (Number.isNaN(JWT_EXPIRES_IN_SECONDS) || JWT_EXPIRES_IN_SECONDS <= 0) {
    console.error(`\nFATAL ERROR: Giá trị JWT_EXPIRES_IN không hợp lệ: "${JWT_EXPIRES_IN_STR}". Nó phải là một số nguyên dương chỉ số giây.\n`);
    JWT_EXPIRES_IN_SECONDS = undefined; // Đặt lại thành undefined nếu không hợp lệ
  }
}

export async function POST(req: NextRequest) {
  if (!JWT_SECRET || !JWT_EXPIRES_IN_SECONDS) {
      console.error("Login API Error: Cấu hình JWT_SECRET hoặc JWT_EXPIRES_IN bị thiếu hoặc không hợp lệ.");
      return NextResponse.json({ message: 'Lỗi cấu hình máy chủ.' }, { status: 500 });
  }

  try {
    const body = await req.json();
    const { identifier, password } = body;

    if (!identifier || !password) {
      return NextResponse.json({ message: 'Vui lòng cung cấp tên đăng nhập/email và mật khẩu.' }, { status: 400 });
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { username: identifier },
          { email: identifier },
        ],
      },
    });

    if (!user) {
      console.warn(`Login attempt failed: User not found for identifier "${identifier}"`);
      return NextResponse.json({ message: 'Thông tin đăng nhập không chính xác.' }, { status: 401 }); // Unauthorized
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      console.warn(`Login attempt failed: Invalid password for user "${user.username}" (ID: ${user.id})`);
      return NextResponse.json({ message: 'Thông tin đăng nhập không chính xác.' }, { status: 401 }); // Unauthorized
    }


    const payload = {
      userId: user.id,
      username: user.username,
      email: user.email,
      role: user.role, 
    };

    // 8. Tạo JWT
    const token = jwt.sign(payload, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN_SECONDS,
    });

    const expires = new Date(Date.now() + JWT_EXPIRES_IN_SECONDS * 1000); 

    // 10. Tạo bản ghi session trong Database
    try {
        await prisma.session.create({
            data: {
                userId: user.id,
                sessionToken: token,
                expiresAt: expires, 
            },
        });
        console.log(`Session created successfully in DB for user ${user.id}`);
    } catch (dbError) {
        console.error("\n!!! DATABASE ERROR while creating session:", JSON.stringify(dbError, null, 2), "\n");
        return NextResponse.json({ message: 'Lỗi nội bộ khi tạo phiên đăng nhập.' }, { status: 500 });
    }

    (await
      cookies()).set('session_token', token, {
      httpOnly: true, 
      secure: process.env.NODE_ENV === 'production', 
      expires: expires, 
      path: '/', 
    });

    console.log(`User logged in successfully: ${user.username} (ID: ${user.id})`);
    return NextResponse.json(
      {
        message: 'Đăng nhập thành công!',
        user: {
          id: user.id,
          name: user.fullName,
          username: user.username,
          email: user.email,
          role: user.role,
        }
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("\n!!! UNEXPECTED ERROR in Login API:", error, "\n");

    if (error instanceof SyntaxError && error.message.includes('JSON')) {
        return NextResponse.json({ message: 'Dữ liệu gửi lên không hợp lệ (Invalid JSON).' }, { status: 400 });
    }

    return NextResponse.json({ message: 'Đã xảy ra lỗi không mong muốn.' }, { status: 500 });
  } finally {
     await prisma.$disconnect().catch(e => console.error("Error disconnecting Prisma:", e));
  }
}