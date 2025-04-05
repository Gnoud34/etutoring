import { type NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client"; 

interface JwtPayload {
  userId: string;
  role: string;
  [key: string]: unknown;
}
interface AuthInfo {
  userId: string;
  role: string;
}

async function verifyAndGetAuthInfo(): Promise<AuthInfo | null> {
  const JWT_SECRET = process.env.JWT_SECRET;
  if (!JWT_SECRET) {
    console.error("[API Blog Delete] JWT_SECRET missing.");
    return null;
  }
  try {
    const cookieStore = cookies();
    const tokenCookie = (await cookieStore).get("session_token");
    if (!tokenCookie?.value) return null;
    const payload = jwt.verify(tokenCookie.value, JWT_SECRET) as JwtPayload;
    if (payload?.userId && payload?.role) {
      return { userId: payload.userId, role: payload.role };
    }
    console.warn("[API Blog Delete] JWT payload missing userId or role");
    return null;
  } catch (error) {
    console.error("[API Blog Delete] Token verification failed:", error);
    return null;
  }
}

const uuidSchema = z.string().uuid("Invalid Blog ID format.");

export async function POST(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const blogId = searchParams.get("id");

  if (!blogId) {
    return NextResponse.json(
      { success: false, message: "Missing 'id' query parameter." },
      { status: 400 }
    );
  }
  const idValidation = uuidSchema.safeParse(blogId);
  if (!idValidation.success) {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid 'id' query parameter.",
        errors: idValidation.error.flatten().formErrors,
      },
      { status: 400 }
    );
  }
  const validatedBlogId = idValidation.data;

  const authInfo = await verifyAndGetAuthInfo();
  if (!authInfo) {
    return NextResponse.json(
      { success: false, message: "Authentication required." },
      { status: 401 }
    );
  }

  try {
    const blog = await prisma.blog.findUnique({
      where: { id: validatedBlogId },
      select: { authorId: true },
    });

    if (!blog) {
      return NextResponse.json(
        { success: false, message: "Blog post not found." },
        { status: 404 }
      );
    }

    if (blog.authorId !== authInfo.userId && authInfo.role !== "ADMIN") {
      return NextResponse.json(
        {
          success: false,
          message:
            "Forbidden: You do not own this blog post or lack admin privileges.",
        },
        { status: 403 }
      );
    }

    await prisma.blog.delete({
      where: { id: validatedBlogId },
    });

    //Thêm xoá comment của blog :D
    await prisma.comment.deleteMany({
        where: { blogId: validatedBlogId },})

    return NextResponse.json(
      {
        success: true,
        message: "Blog post deleted successfully.",
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error(`Error deleting blog post ${validatedBlogId}:`, error);
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        return NextResponse.json(
          {
            success: false,
            message: "Blog post not found (perhaps already deleted).",
          },
          { status: 404 }
        );
      }
    }
    return NextResponse.json(
      {
        success: false,
        message:
          (error instanceof Error ? error.message : "An error occurred while deleting the blog post."),
      },
      { status: 500 }
    );
  }
}
