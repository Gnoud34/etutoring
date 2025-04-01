// File: app/api/login/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs'; // Sử dụng bcryptjs
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers'; // Import từ next/headers cho App Router

// Khởi tạo Prisma Client
const prisma = new PrismaClient();

// --- Lấy cấu hình từ biến môi trường ---
const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN_STR = process.env.JWT_EXPIRES_IN;

// --- Kiểm tra và xử lý biến môi trường ---
// Lưu ý: Việc kiểm tra này xảy ra khi module được load.
// Nếu biến môi trường bị thiếu/sai, lỗi sẽ được log khi server khởi động hoặc khi API được gọi lần đầu.
let JWT_EXPIRES_IN_SECONDS: number | undefined;

if (!JWT_SECRET) {
  console.error("\nFATAL ERROR: Biến môi trường JWT_SECRET chưa được định nghĩa.\n");
  // Trong production, bạn có thể muốn throw lỗi ở đây để ngăn server khởi động:
  // throw new Error("FATAL ERROR: Biến môi trường JWT_SECRET chưa được định nghĩa.");
}

if (!JWT_EXPIRES_IN_STR) {
  console.error("\nFATAL ERROR: Biến môi trường JWT_EXPIRES_IN chưa được định nghĩa.\n");
  // throw new Error("FATAL ERROR: Biến môi trường JWT_EXPIRES_IN chưa được định nghĩa.");
} else {
  JWT_EXPIRES_IN_SECONDS = parseInt(JWT_EXPIRES_IN_STR, 10);
  if (isNaN(JWT_EXPIRES_IN_SECONDS) || JWT_EXPIRES_IN_SECONDS <= 0) {
    console.error(`\nFATAL ERROR: Giá trị JWT_EXPIRES_IN không hợp lệ: "${JWT_EXPIRES_IN_STR}". Nó phải là một số nguyên dương chỉ số giây.\n`);
    // throw new Error(`FATAL ERROR: Giá trị JWT_EXPIRES_IN không hợp lệ: "${JWT_EXPIRES_IN_STR}".`);
    JWT_EXPIRES_IN_SECONDS = undefined; // Đặt lại thành undefined nếu không hợp lệ
  }
}

// --- API Handler cho phương thức POST ---
export async function POST(req: NextRequest) {
  // Kiểm tra lại các biến môi trường quan trọng trước khi xử lý request
  // Điều này đảm bảo rằng nếu có lỗi load ENV ở trên, API sẽ không thực thi logic chính
  if (!JWT_SECRET || !JWT_EXPIRES_IN_SECONDS) {
      console.error("Login API Error: Cấu hình JWT_SECRET hoặc JWT_EXPIRES_IN bị thiếu hoặc không hợp lệ.");
      return NextResponse.json({ message: 'Lỗi cấu hình máy chủ.' }, { status: 500 });
  }

  try {
    // 1. Parse request body
    const body = await req.json();
    const { identifier, password } = body;

    // 2. Validate input
    if (!identifier || !password) {
      return NextResponse.json({ message: 'Vui lòng cung cấp tên đăng nhập/email và mật khẩu.' }, { status: 400 });
    }

    // 3. Tìm người dùng trong database
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { username: identifier },
          { email: identifier },
        ],
      },
    });

    // 4. Kiểm tra nếu người dùng không tồn tại
    if (!user) {
      console.warn(`Login attempt failed: User not found for identifier "${identifier}"`);
      // Trả về lỗi chung để tránh tiết lộ user nào tồn tại/không tồn tại
      return NextResponse.json({ message: 'Thông tin đăng nhập không chính xác.' }, { status: 401 }); // Unauthorized
    }

    // 5. So sánh mật khẩu cung cấp với mật khẩu đã hash trong DB
    const isPasswordValid = await bcrypt.compare(password, user.password);

    // 6. Kiểm tra nếu mật khẩu không đúng
    if (!isPasswordValid) {
      console.warn(`Login attempt failed: Invalid password for user "${user.username}" (ID: ${user.id})`);
      return NextResponse.json({ message: 'Thông tin đăng nhập không chính xác.' }, { status: 401 }); // Unauthorized
    }

    // --- Đăng nhập thành công ---

    // 7. Chuẩn bị payload cho JWT
    const payload = {
      userId: user.id,
      username: user.username,
      email: user.email,
      role: user.role, // Lấy vai trò từ user object
      // Không bao giờ đưa mật khẩu hoặc thông tin nhạy cảm vào payload!
    };

    // 8. Tạo JWT
    const token = jwt.sign(payload, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN_SECONDS, // Sử dụng số giây từ ENV
    });

    // 9. Tính toán thời gian hết hạn (Date object) cho session và cookie
    const expires = new Date(Date.now() + JWT_EXPIRES_IN_SECONDS * 1000); // Nhân 1000 để thành milliseconds

    // 10. Tạo bản ghi session trong Database
    try {
        await prisma.session.create({
            data: {
                userId: user.id,
                sessionToken: token, // Lưu JWT vào DB theo schema mới
                expiresAt: expires, // Lưu thời gian hết hạn
                // id và createdAt sẽ được tự động tạo bởi Prisma/@default
            },
        });
        console.log(`Session created successfully in DB for user ${user.id}`);
    } catch (dbError) {
        // Log chi tiết lỗi khi tạo session để debug
        console.error("\n!!! DATABASE ERROR while creating session:", JSON.stringify(dbError, null, 2), "\n");
        // Trả về lỗi server cho client
        return NextResponse.json({ message: 'Lỗi nội bộ khi tạo phiên đăng nhập.' }, { status: 500 });
    }

    // 11. Set JWT vào HTTP-Only Cookie
    (await
      // 11. Set JWT vào HTTP-Only Cookie
      cookies()).set('session_token', token, {
      httpOnly: true, // Quan trọng: Ngăn JS client truy cập cookie
      secure: process.env.NODE_ENV === 'production', // Chỉ gửi qua HTTPS ở production
      expires: expires, // Thời gian hết hạn của cookie
      path: '/', // Cookie áp dụng cho toàn bộ website
    });

    // 12. Trả về response thành công cho client
    console.log(`User logged in successfully: ${user.username} (ID: ${user.id})`);
    return NextResponse.json(
      {
        message: 'Đăng nhập thành công!',
        // Chỉ trả về thông tin user an toàn, không nhạy cảm
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
        }
      },
      { status: 200 }
    );

  } catch (error) {
    // Xử lý các lỗi không mong muốn khác (ví dụ: lỗi parse JSON, lỗi mạng...)
    console.error("\n!!! UNEXPECTED ERROR in Login API:", error, "\n");

    // Kiểm tra nếu lỗi là do parse JSON không thành công
    if (error instanceof SyntaxError && error.message.includes('JSON')) {
        return NextResponse.json({ message: 'Dữ liệu gửi lên không hợp lệ (Invalid JSON).' }, { status: 400 });
    }

    // Lỗi chung
    return NextResponse.json({ message: 'Đã xảy ra lỗi không mong muốn.' }, { status: 500 });
  } finally {
     // Luôn đóng kết nối Prisma sau khi xử lý xong request
     // Quan trọng trong môi trường serverless/edge
     await prisma.$disconnect().catch(e => console.error("Error disconnecting Prisma:", e));
  }
}