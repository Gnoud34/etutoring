import { type NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const bucketName = process.env.SUPABASE_DOCUMENTS_BUCKET;
const JWT_SECRET = process.env.JWT_SECRET;

let supabaseAdmin: ReturnType<typeof createClient> | null = null;
if (supabaseUrl && supabaseServiceKey) {
  supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);
} else {
  console.error(
    "CRITICAL ERROR: Supabase config missing for Document Delete API."
  );
}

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
  if (!JWT_SECRET) {
    console.error("[API Doc Delete] JWT_SECRET missing.");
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
    console.warn("[API Doc Delete] JWT payload missing userId or role");
    return null;
  } catch (error) {
    console.error("[API Doc Delete] Token verification failed:", error);
    return null;
  }
}

const uuidSchema = z.string().uuid("Invalid Document ID format.");

function getStoragePathFromUrl(
  publicUrl: string | null,
  bucket: string | undefined
): string | null {
  if (!publicUrl || !bucket) return null;
  try {
    const url = new URL(publicUrl);
    const prefix = `/storage/v1/object/public/${bucket}/`;
    if (url.pathname.startsWith(prefix)) {
      return decodeURIComponent(url.pathname.substring(prefix.length));
    }
    return null;
  } catch (e) {
    console.error("Error parsing document URL for deletion:", e);
    return null;
  }
}

export async function POST(request: NextRequest) {
  if (!supabaseAdmin || !bucketName) {
    return NextResponse.json(
      { success: false, message: "Server configuration error (Storage)." },
      { status: 500 }
    );
  }

  const authInfo = await verifyAndGetAuthInfo();
  if (!authInfo) {
    return NextResponse.json(
      { success: false, message: "Authentication required." },
      { status: 401 }
    );
  }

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

  try {
    const document = await prisma.document.findUnique({
      where: { id: validatedDocumentId },
      select: { userId: true, documentUrl: true },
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

    const storagePath = getStoragePathFromUrl(document.documentUrl, bucketName);
    if (storagePath) {
      console.log(
        `Attempting to delete from storage: bucket='${bucketName}', path='${storagePath}'`
      );
      try {
        const { error: storageError } = await supabaseAdmin.storage
          .from(bucketName)
          .remove([storagePath]);
        if (storageError) {
          console.warn(
            `Failed to delete file from storage (proceeding with DB delete): ${storagePath}`,
            storageError
          );
        } else {
          console.log(`Successfully deleted from storage: ${storagePath}`);
        }
      } catch (storageCatchError) {
        console.error(
          `Unexpected error during storage deletion for ${storagePath}:`,
          storageCatchError
        );
      }
    } else {
      console.warn(
        `Could not determine storage path from URL: ${document.documentUrl}. Skipping storage deletion.`
      );
    }

    await prisma.document.delete({
      where: { id: validatedDocumentId },
    });

    return NextResponse.json(
      { success: true, message: "Document deleted successfully." },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error(`Error deleting document ${validatedDocumentId}:`, error);
    return NextResponse.json(
      {
        success: false,
        message:
          (error instanceof Error ? error.message : "An error occurred while deleting the document."),
      },
      { status: 500 }
    );
  }
}
