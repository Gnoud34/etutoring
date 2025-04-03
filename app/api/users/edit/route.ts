import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { StreamChat } from "stream-chat";

interface JwtPayload {
  userId: string;
  [key: string]: unknown;
}

async function getVerifiedUserIdFromCookie(): Promise<string | null> {
  const JWT_SECRET = process.env.JWT_SECRET;
  if (!JWT_SECRET) {
    console.error("[API User Edit] JWT_SECRET missing.");
    return null;
  }
  try {
    const cookieStore = cookies();
    const tokenCookie = (await cookieStore).get("session_token");
    if (!tokenCookie?.value) return null;
    const payload = jwt.verify(tokenCookie.value, JWT_SECRET) as JwtPayload;
    return payload?.userId ?? null;
  } catch (error) {
    console.error("[API User Edit] Token verification failed:", error);
    return null;
  }
}

const updateProfileSchema = z
  .object({
    fullName: z
      .string()
      .min(1, "Họ tên không được để trống")
      .max(191)
      .optional(),
    email: z.string().email("Email không hợp lệ").max(191).optional(),
    gender: z.string().max(50).optional().nullable(),
    dateOfBirth: z.preprocess((arg) => {
      if (!arg || typeof arg !== "string") return arg;
      const date = new Date(arg);
      return !isNaN(date.getTime()) ? date : arg;
    }, z.date({ invalid_type_error: "Ngày sinh không hợp lệ" }).optional().nullable()),
    phoneNumber: z.string().max(20).optional().nullable(),
    address: z.string().max(255).optional().nullable(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Cần cung cấp ít nhất một trường để cập nhật.",
  });

export async function POST(request: NextRequest) {
  const apiKey = process.env.NEXT_PUBLIC_STREAM_API_KEY;
  const apiSecret = process.env.STREAM_SECRET;

  const userId = await getVerifiedUserIdFromCookie();
  if (!userId) {
    return NextResponse.json({ message: "Yêu cầu xác thực." }, { status: 401 });
  }

  let validatedData;
  try {
    const body = await request.json();
    const validationResult = updateProfileSchema.safeParse(body);
    if (!validationResult.success) {
      console.warn(
        "[API User Edit] Invalid input data:",
        validationResult.error.flatten()
      );
      return NextResponse.json(
        {
          message: "Dữ liệu không hợp lệ.",
          errors: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }
    validatedData = validationResult.data;
  } catch (error) {
    console.error("[API User Edit] Error parsing request body:", error);
    return NextResponse.json(
      { message: "Request body không hợp lệ." },
      { status: 400 }
    );
  }

  try {
    if (validatedData.email) {
      const existingUserWithEmail = await prisma.user.findFirst({
        where: {
          email: validatedData.email,
          id: { not: userId },
        },
        select: { id: true },
      });
      if (existingUserWithEmail) {
        return NextResponse.json(
          { message: "Email này đã được sử dụng bởi tài khoản khác." },
          { status: 409 }
        );
      }
    }

    console.log(
      `[API User Edit POST] Updating user ${userId} with data:`,
      validatedData
    );
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: validatedData,
      select: {
        id: true,
        username: true,
        fullName: true,
        email: true,
        role: true,
        avatarUrl: true,
        gender: true,
        dateOfBirth: true,
        phoneNumber: true,
        address: true,
      },
    });
    console.log(`[API User Edit POST] User ${userId} updated successfully.`);

    if (apiKey && apiSecret && validatedData.fullName !== undefined) {
      try {
        const serverClient = StreamChat.getInstance(apiKey, apiSecret);
        await serverClient.partialUpdateUser({
          id: userId,
          set: { name: validatedData.fullName },
        });
      } catch (streamError) {
        console.error(
          `[API User Edit POST] Failed to sync name update to Stream for user ${userId}:`,
          streamError
        );
      }
    }

    return NextResponse.json(updatedUser, { status: 200 });
  } catch (error) {
    console.error(`[API User Edit POST] Error updating user ${userId}:`, error);
    return NextResponse.json(
      { message: "Đã xảy ra lỗi khi cập nhật thông tin." },
      { status: 500 }
    );
  } finally {
  }
}
