import { type NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const documentId = searchParams.get("id");
    const userId = searchParams.get("userId");

    if (documentId) {
      return await getDocumentById(documentId);
    } else {
      return await getAllDocuments(userId);
    }
  } catch (error) {
    console.error("Error fetching documents:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Đã xảy ra lỗi khi lấy thông tin document",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

async function getDocumentById(documentId: string) {
  const document = await prisma.document.findUnique({
    where: { id: documentId },
    select: {
      id: true,
      userId: true,
      fileName: true,
      documentUrl: true,
      createdAt: true,
    },
  });

  if (!document) {
    return NextResponse.json(
      { success: false, message: "Không tìm thấy document với ID đã cung cấp" },
      { status: 404 }
    );
  }

  return NextResponse.json({ success: true, data: document }, { status: 200 });
}

async function getAllDocuments(userId: string | null) {
  const documents = await prisma.document.findMany({
    where: {
      userId: userId || undefined,
    },
    select: {
      id: true,
      userId: true,
      fileName: true,
      documentUrl: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    success: true,
    data: documents,
  }, { status: 200 });
}