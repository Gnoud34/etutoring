import { type NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

interface JwtPayload {
  userId: string;
  [key: string]: unknown;
}

async function getVerifiedUserIdFromCookie(): Promise<string | null> {
  const JWT_SECRET = process.env.JWT_SECRET;
  if (!JWT_SECRET) {
    console.error("[API Blogs GET] JWT_SECRET missing.");
    return null;
  }
  try {
    const cookieStore = cookies();
    const tokenCookie = (await cookieStore).get("session_token");
    if (!tokenCookie?.value) return null;
    const payload = jwt.verify(tokenCookie.value, JWT_SECRET) as JwtPayload;
    return payload.userId;
  } catch (error) {
    console.error("[API Blogs GET] Token verification failed:", error);
    return null;
  }
}

export async function GET(request: NextRequest) {
  const userId = await getVerifiedUserIdFromCookie();
  if (!userId) {
    return NextResponse.json(
      { success: false, message: "Authentication required." },
      { status: 401 }
    );
  }

  try {
    const searchParams = request.nextUrl.searchParams;
    const blogId = searchParams.get("id");

    if (blogId) {
      const blog = await prisma.blog.findUnique({
        where: { id: blogId },
        include: {
          author: {
            select: { id: true, fullName: true, email: true, avatarUrl: true },
          },
          Comment: {
            include: {
              author: {
                select: {
                  id: true,
                  fullName: true,
                  avatarUrl: true,
                  role: true,
                },
              },
            },
            orderBy: {
              createdAt: "desc",
            },
          },
        },
      });

      if (!blog) {
        return NextResponse.json(
          { success: false, message: "Blog post not found." },
          { status: 404 }
        );
      }
      return NextResponse.json({ success: true, data: blog }, { status: 200 });
      // biome-ignore lint/style/noUselessElse: <explanation>
    } else {
      const blogs = await prisma.blog.findMany({
        include: {
          author: {
            select: { id: true, fullName: true, email: true, avatarUrl: true },
          },
          _count: { select: { Comment: true } },
        },
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json({ success: true, data: blogs }, { status: 200 });
    }
  } catch (error) {
    console.error("Error fetching blogs:", error);
    return NextResponse.json(
      {
        success: false,
        message: "An error occurred while fetching blogs.",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
