import { type NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "@/lib/prisma"; 

interface JwtPayload { userId: string; [key: string]: unknown; }
async function getVerifiedUserIdFromCookie(): Promise<string | null> {
    const JWT_SECRET = process.env.JWT_SECRET;
    if (!JWT_SECRET) { console.error("[API Blog Create] JWT_SECRET missing."); return null; }
    try {
        const cookieStore = cookies();
        const tokenCookie = cookieStore.get("session_token"); 
        if (!tokenCookie?.value) return null;
        const payload = jwt.verify(tokenCookie.value, JWT_SECRET) as JwtPayload;
        return payload?.userId ?? null;
    } catch (error) {
        console.error("[API Blog Create] Token verification failed:", error);
        return null;
    }
}

const createBlogSchema = z.object({
  title: z.string()
            .min(3, { message: "Title need at least 3 characters" })
            .max(255, { message: "Tiêu đề không được vượt quá 255 ký tự." }),
  content: z.string()
            .min(10, { message: "Nội dung phải có ít nhất 10 ký tự." }),
  imageUrl: z.string()
             .url({ message: "URL hình ảnh không hợp lệ." })
             .max(2048, { message: "URL hình ảnh quá dài." })
             .optional() 
             .or(z.literal('')) 
             .nullable(),
});

// --- API Handler cho POST ---
export async function POST(request: NextRequest) {
  // 1. Xác thực người dùng -> Lấy authorId
  const authorId = await getVerifiedUserIdFromCookie();
  if (!authorId) {
    return NextResponse.json({ message: "Yêu cầu xác thực." }, { status: 401 });
  }

  // TODO (Optional): Thêm bước kiểm tra quyền (Authorization) ở đây
  const user = await prisma.user.findUnique({ where: { id: authorId }, select: { role: true } });
  if (user?.role !== 'TUTOR' && user?.role !== 'ADMIN') {
      return NextResponse.json({ message: "Không có quyền tạo blog." }, { status: 403 });
  }

  // 2. Parse và Validate Request Body
  let validatedData;
  try {
    const body = await request.json();
    const validationResult = createBlogSchema.safeParse(body);
    if (!validationResult.success) {
      console.warn("[API Blog Create] Invalid input:", validationResult.error.flatten());
      return NextResponse.json(
        { message: "Dữ liệu không hợp lệ.", errors: validationResult.error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    validatedData = validationResult.data;

    // Xử lý imageUrl: nếu là chuỗi rỗng thì coi như null
    if (validatedData.imageUrl === '') {
        validatedData.imageUrl = null;
    }

  } catch (error) {
    console.error("[API Blog Create] Error parsing request body:", error);
    return NextResponse.json({ message: "Request body không hợp lệ." }, { status: 400 });
  }

  // 3. Tạo Blog trong Database
  try {
    const newBlog = await prisma.blog.create({
      data: {
        title: validatedData.title,
        content: validatedData.content,
        imageUrl: validatedData.imageUrl, // Lưu null nếu không có hoặc là chuỗi rỗng
        authorId: authorId, // Lấy từ user đã xác thực
      },
       // Include thông tin author nếu muốn trả về ngay
       include: {
           author: {
               select: { id: true, fullName: true, avatarUrl: true }
           }
       }
    });

    console.log(`[API Blog Create] Blog created successfully by user ${authorId}. Blog ID: ${newBlog.id}`);

    // 4. Trả về bài blog vừa tạo
    return NextResponse.json({ success: true, data: newBlog }, { status: 201 }); // 201 Created

  } catch (error) {
    console.error(`[API Blog Create] Error creating blog for user ${authorId}:`, error);
    // Xử lý các lỗi cụ thể từ Prisma nếu cần (ví dụ: lỗi unique constraint?)
    return NextResponse.json(
      { message: "Đã xảy ra lỗi khi tạo bài blog." },
      { status: 500 }
    );
  }
  // finally { await prisma.$disconnect(); } // Nếu không dùng singleton
}