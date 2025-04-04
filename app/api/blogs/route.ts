import { type NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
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
          { success: false, message: "Không tìm thấy blog với ID đã cung cấp" },
          { status: 404 }
        );
      }

      return NextResponse.json({ success: true, data: blog }, { status: 200 });
    }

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
  } catch (error) {
    console.error("Error fetching blogs:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Đã xảy ra lỗi khi lấy thông tin blog",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
