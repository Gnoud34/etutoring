// app/api/blogs/comments/route.ts
import { type NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

interface JwtPayload {
  userId: string;
  [key: string]: unknown;
}

async function getVerifiedUserIdFromCookie(): Promise<string | null> {
  const JWT_SECRET = process.env.JWT_SECRET;
  if (!JWT_SECRET) {
    console.error("[API Blog Comment] JWT_SECRET missing.");
    return null;
  }
  try {
    const cookieStore = cookies();
    const tokenCookie = (await cookieStore).get("session_token");
    if (!tokenCookie?.value) return null;
    const payload = jwt.verify(tokenCookie.value, JWT_SECRET) as JwtPayload;
    return payload?.userId ?? null;
  } catch (error) {
    console.error("[API Blog Comment] Token verification failed:", error);
    return null;
  }
}

const createCommentSchema = z.object({
  content: z
    .string()
    .min(1, { message: "Comment content cannot be empty." })
    .max(1000, { message: "Comment content cannot exceed 1000 characters." }),
});

const uuidSchema = z.string().uuid("Invalid Blog ID format.");

export async function POST(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const blogId = searchParams.get("blogId");

  if (!blogId) {
    return NextResponse.json(
      { success: false, message: "Missing 'blogId' query parameter." },
      { status: 400 }
    );
  }
  const blogIdValidation = uuidSchema.safeParse(blogId);
  if (!blogIdValidation.success) {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid 'blogId' parameter.",
        errors: blogIdValidation.error.flatten().formErrors,
      },
      { status: 400 }
    );
  }
  const validatedBlogId = blogIdValidation.data;

  const authorId = await getVerifiedUserIdFromCookie();
  if (!authorId) {
    return NextResponse.json(
      { success: false, message: "Authentication required to comment." },
      { status: 401 }
    );
  }

  let validatedBodyData: z.infer<typeof createCommentSchema>;
  try {
    const body = await request.json();
    const validationResult = createCommentSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid data.",
          errors: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }
    validatedBodyData = validationResult.data;
  } catch (error) {
    return NextResponse.json(
      { success: false, message: "Invalid request body.", error },
      { status: 400 }
    );
  }

  try {
    const blogExists = await prisma.blog.findUnique({
      where: { id: validatedBlogId },
      select: { id: true },
    });
    if (!blogExists) {
      return NextResponse.json(
        { success: false, message: "Blog post not found." },
        { status: 404 }
      );
    }

    const newComment = await prisma.comment.create({
      data: {
        content: validatedBodyData.content,
        blogId: validatedBlogId,
        authorId: authorId,
      },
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
    });

    return NextResponse.json(
      { success: true, data: newComment },
      { status: 201 }
    );
  } catch (error) {
    console.error(
      `[API Blog Comment] Error creating comment by ${authorId} on blog ${validatedBlogId}:`,
      error
    );
    return NextResponse.json(
      {
        success: false,
        message: "An error occurred while posting the comment.",
      },
      { status: 500 }
    );
  }
}
