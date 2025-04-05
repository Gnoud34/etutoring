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
    console.error("[API Documents GET] JWT_SECRET missing.");
    return null;
  }
  try {
    const cookieStore = cookies();
    const tokenCookie = (await cookieStore).get("session_token");
    if (!tokenCookie?.value) return null;
    const payload = jwt.verify(tokenCookie.value, JWT_SECRET) as JwtPayload;
    return payload?.userId ?? null;
  } catch (error) {
    console.error("[API Documents GET] Token verification failed:", error);
    return null;
  }
}

async function getDocumentById(documentId: string) {
  try {
    const document = await prisma.document.findUnique({
      where: { id: documentId },
      include: {
        author: {
          select: { id: true, fullName: true, email: true, avatarUrl: true },
        },
      },
    });

    if (!document) {
      return NextResponse.json(
        { success: false, message: "Document not found with the provided ID." },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { success: true, data: document },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching document by ID:", error);
    return NextResponse.json(
      {
        success: false,
        message: "An error occurred while fetching the document.",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

async function getAllDocumentsForUser(userId: string) {
  try {
    const documents = await prisma.document.findMany({
      where: { userId: userId }, // Filter by the logged-in user's ID
      include: {
        author: {
          select: { id: true, fullName: true, email: true, avatarUrl: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(
      { success: true, data: documents },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching documents for user:", error);
    return NextResponse.json(
      {
        success: false,
        message: "An error occurred while fetching documents.",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  const loggedInUserId = await getVerifiedUserIdFromCookie();
  if (!loggedInUserId) {
    return NextResponse.json(
      { success: false, message: "Authentication required." },
      { status: 401 }
    );
  }

  const searchParams = request.nextUrl.searchParams;
  const documentId = searchParams.get("id");

  if (documentId) {
    return await getDocumentById(documentId);
  }
  return await getAllDocumentsForUser(loggedInUserId);
}
