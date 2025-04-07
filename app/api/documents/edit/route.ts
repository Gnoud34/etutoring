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
interface AuthInfo {
  userId: string;
  role: string;
}

async function verifyAndGetAuthInfo(): Promise<AuthInfo | null> {
  const JWT_SECRET = process.env.JWT_SECRET;
  if (!JWT_SECRET) {
    console.error("[API Doc Edit] JWT_SECRET missing.");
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
    console.warn("[API Doc Edit] JWT payload missing userId or role");
    return null;
  } catch (error) {
    console.error("[API Doc Edit] Token verification failed:", error);
    return null;
  }
}

const uuidSchema = z.string().uuid("Invalid Document ID format.");

const editDocumentSchema = z.object({
  fileName: z
    .string()
    .min(1, { message: "File name cannot be empty." })
    .max(255, { message: "File name cannot exceed 255 characters." }),
});

export async function POST(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const documentId = searchParams.get("id");

  if (!documentId) {
    return NextResponse.json(
      { success: false, message: "Missing 'id' query parameter." },
      { status: 400 }
    );
  }
  const idValidation = uuidSchema.safeParse(documentId);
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
  const validatedDocumentId = idValidation.data;

  const authInfo = await verifyAndGetAuthInfo();
  if (!authInfo) {
    return NextResponse.json(
      { success: false, message: "Authentication required." },
      { status: 401 }
    );
  }

  let validatedBodyData: z.infer<typeof editDocumentSchema>;
  try {
    const body = await request.json();
    const validationResult = editDocumentSchema.safeParse(body);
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
    validatedBodyData = validationResult.data;
  } catch (error) {
    return NextResponse.json(
      { success: false, message: "Invalid request body.", errors: error },
      { status: 400 }
    );
  }

  try {
    const document = await prisma.document.findUnique({
      where: { id: validatedDocumentId },
      select: { userId: true },
    });

    if (!document) {
      return NextResponse.json(
        { success: false, message: "Document not found." },
        { status: 404 }
      );
    }

    if (document.userId !== authInfo.userId && authInfo.role !== "ADMIN") {
      return NextResponse.json(
        {
          success: false,
          message:
            "Forbidden: You do not own this document or lack admin privileges.",
        },
        { status: 403 }
      );
    }

    const updatedDocument = await prisma.document.update({
      where: { id: validatedDocumentId },
      data: {
        fileName: validatedBodyData.fileName,
      },
      include: {
        author: {
          select: { id: true, fullName: true, email: true, avatarUrl: true },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Document file name updated successfully.",
        data: updatedDocument,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error(`Error updating document ${validatedDocumentId}:`, error);
    // Handle potential Prisma errors (e.g., unique constraint if applicable)
    return NextResponse.json(
      {
        success: false,
        message:
          (error instanceof Error ? error.message : "An error occurred while updating the document."),
      },
      { status: 500 }
    );
  }
}
