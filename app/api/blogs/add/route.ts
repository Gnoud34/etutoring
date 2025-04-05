import { type NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

interface JwtPayload {
  userId: string;
  role: string;
  [key: string]: unknown;
}

async function getVerifiedUserIdFromCookie(): Promise<string | null> {
  const JWT_SECRET = process.env.JWT_SECRET;
  if (!JWT_SECRET) {
    console.error("[API Blog Create] JWT_SECRET missing.");
    return null;
  }
  try {
    const cookieStore = cookies();
    const tokenCookie = (await cookieStore).get("session_token");
    if (!tokenCookie?.value) return null;
    const payload = jwt.verify(tokenCookie.value, JWT_SECRET) as JwtPayload;
    return payload?.userId ?? null;
  } catch (error) {
    console.error("[API Blog Create] Token verification failed:", error);
    return null;
  }
}

const createBlogSchema = z.object({
  title: z
    .string()
    .min(3, { message: "Title must be at least 3 characters long." })
    .max(255, { message: "Title cannot exceed 255 characters." }),
  content: z
    .string()
    .min(10, { message: "Content must be at least 10 characters long." }),
  imageUrl: z
    .string()
    .url({ message: "Invalid image URL." })
    .max(2048, { message: "Image URL is too long." })
    .optional()
    .or(z.literal(""))
    .nullable(),
});

export async function POST(request: NextRequest) {
  const authorId = await getVerifiedUserIdFromCookie();
  if (!authorId) {
    return NextResponse.json(
      { success: false, message: "Authentication required." },
      { status: 401 }
    );
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: authorId },
      select: { role: true },
    });
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Authenticated user not found." },
        { status: 401 }
      );
    }
    if (user.role !== "TUTOR" && user.role !== "ADMIN") {
      return NextResponse.json(
        {
          success: false,
          message: "Forbidden: Insufficient privileges to create blog post.",
        },
        { status: 403 }
      );
    }
  } catch (dbError) {
    console.error("[API Blog Create] Error fetching user role:", dbError);
    return NextResponse.json(
      { success: false, message: "Error verifying user permissions." },
      { status: 500 }
    );
  }

  let validatedData: z.infer<typeof createBlogSchema>;
  try {
    const body = await request.json();
    const validationResult = createBlogSchema.safeParse(body);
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
    validatedData = validationResult.data;

    if (validatedData.imageUrl === "") {
      validatedData.imageUrl = null;
    }
  } catch (error) {
    console.error("[API Blog Create] Error parsing request body:", error);
    return NextResponse.json(
      { success: false, message: "Invalid request body." },
      { status: 400 }
    );
  }

  try {
    const newBlog = await prisma.blog.create({
      data: {
        title: validatedData.title,
        content: validatedData.content,
        imageUrl: validatedData.imageUrl,
        authorId: authorId,
      },
      include: {
        author: {
          select: { id: true, fullName: true, avatarUrl: true },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Blog post created successfully.",
        data: newBlog,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(
      `[API Blog Create] Error creating blog for user ${authorId}:`,
      error
    );
    return NextResponse.json(
      {
        success: false,
        message: "An error occurred while creating the blog post.",
      },
      { status: 500 }
    );
  }
}
