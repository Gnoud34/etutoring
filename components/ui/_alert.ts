import { type NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

interface JwtPayload {
  userId: string;
  [key: string]: unknown;
}

async function getVerifiedUserIdFromCookie(): Promise<string | null> {
  const JWT_SECRET = process.env.JWT_SECRET;
  if (!JWT_SECRET) {
    console.error("[API ChangePassword] JWT_SECRET missing.");
    return null;
  }
  try {
    const cookieStore = cookies();
    const tokenCookie = (await cookieStore).get("session_token");
    if (!tokenCookie?.value) return null;
    const payload = jwt.verify(tokenCookie.value, JWT_SECRET) as JwtPayload;
    return payload?.userId ?? null;
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error(
        "[API ChangePassword] Token verification failed:",
        error.message
      );
    } else {
      console.error("[API ChangePassword] Token verification failed:", error);
    }
    return null;
  }
}

const PASSWORD_MIN_LENGTH = 8;
const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required."),
    newPassword: z
      .string()
      .min(
        PASSWORD_MIN_LENGTH,
        `New password must be at least ${PASSWORD_MIN_LENGTH} characters long.`
      )
      .max(100, "New password cannot exceed 100 characters."),
    confirmPassword: z.string().min(1, "Password confirmation is required."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "New passwords do not match.",
    path: ["confirmPassword"],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must be different from the current password.",
    path: ["newPassword"],
  });

export async function PATCH(request: NextRequest) {
  const userId = await getVerifiedUserIdFromCookie();
  if (!userId) {
    return NextResponse.json(
      { success: false, message: "Authentication required." },
      { status: 401 }
    );
  }

  let validatedData: z.infer<typeof changePasswordSchema>;
  try {
    const body = await request.json();
    const validationResult = changePasswordSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid data provided.",
          errors: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }
    validatedData = validationResult.data;
  } catch (error) {
    return NextResponse.json(
      { success: false, message: "Invalid request body.", error },
      { status: 400 }
    );
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { password: true },
    });

    if (!user || !user.password) {
      console.error(
        `Change Password: User ${userId} authenticated but not found in DB or missing password hash.`
      );
      return NextResponse.json(
        { success: false, message: "User profile data inconsistent." },
        { status: 500 }
      );
    }

    const isCurrentPasswordValid = await bcrypt.compare(
      validatedData.currentPassword,
      user.password
    );

    if (!isCurrentPasswordValid) {
      return NextResponse.json(
        { success: false, message: "Incorrect current password." },
        { status: 400 }
      );
    }

    const saltRounds = 10;
    const newHashedPassword = await bcrypt.hash(
      validatedData.newPassword,
      saltRounds
    );

    await prisma.user.update({
      where: { id: userId },
      data: { password: newHashedPassword },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Password updated successfully.",
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error(`Error changing password for user ${userId}:`, error);
    const message =
      error instanceof Error ? error.message : "An unexpected error occurred.";
    return NextResponse.json(
      { success: false, message: `Failed to update password: ${message}` },
      { status: 500 }
    );
  }
}
