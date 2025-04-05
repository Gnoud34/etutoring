import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { v4 as uuidv4 } from "uuid";
import path from "node:path";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { PrismaClient } from "@prisma/client";
import { format } from "date-fns";

const prisma = new PrismaClient();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const bucketName = process.env.SUPABASE_DOCUMENTS_BUCKET;
const JWT_SECRET = process.env.JWT_SECRET;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error("Supabase configuration is missing.");
}
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

interface JwtPayload {
  userId: string;
  [key: string]: unknown; 
}

async function getVerifiedUserIdFromCookie(): Promise<string | null> {
  if (!JWT_SECRET) {
    console.error("[API Upload Doc] JWT_SECRET missing.");
    return null;
  }
  try {
    const cookieStore = cookies();
    const tokenCookie = (await cookieStore).get("session_token");
    if (!tokenCookie?.value) return null;
    const payload = jwt.verify(tokenCookie.value, JWT_SECRET) as JwtPayload;
    return payload?.userId ?? null;
  } catch (error) {
    console.error("[API Upload Doc] Token verification failed:", error);
    return null;
  }
}

export async function POST(req: NextRequest) {
  if (!supabaseUrl || !supabaseServiceKey || !bucketName || !JWT_SECRET) {
    return NextResponse.json(
      { success: false, message: "Server configuration error." },
      { status: 500 }
    );
  }

  let userId: string;
  try {
    userId = (await getVerifiedUserIdFromCookie()) ?? "";
    if (!userId) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }
  } catch {
    return NextResponse.json(
      { success: false, message: "Authentication failed." },
      { status: 401 }
    );
  }

  const maxSize = 50 * 1024 * 1024; 
  let storagePath: string | null = null;
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const desiredFileName = formData.get("desiredFileName") as string | null;

    if (!file) {
      return NextResponse.json(
        { success: false, message: "File not found in request." },
        { status: 400 }
      );
    }
    if (!desiredFileName?.trim()) {
      return NextResponse.json(
        { success: false, message: "File name is required." },
        { status: 400 }
      );
    }

    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // docx
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // xlsx
      "application/vnd.ms-powerpoint",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation", // pptx
      "text/plain", // txt
    ];
    const maxSize = 50 * 1024 * 1024; // 50MB

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        {
          success: false,
          message: `Invalid file type. Allowed: ${allowedTypes.join(", ")}`,
        },
        { status: 400 }
      );
    }
    if (file.size > maxSize) {
      return NextResponse.json(
        {
          success: false,
          message: `File size exceeds limit (${maxSize / 1024 / 1024}MB).`,
        },
        { status: 413 }
      );
    }

    const fileExtension = path.extname(file.name);
    const now = new Date();
    const dateFolder = format(now, "dd-MM-yyyy");
    const uniqueFileName = uuidv4();
    storagePath = `${dateFolder}/${uniqueFileName}${fileExtension}`;

    const fileBuffer = await file.arrayBuffer();

    const { data: uploadData, error: uploadError } = await supabaseAdmin.storage
      .from(bucketName || "")
      .upload(storagePath, fileBuffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      console.error(
        `Supabase Storage upload error for user ${userId}:`,
        uploadError
      );
      storagePath = null; 
      return NextResponse.json(
        {
          success: false,
          message: `Supabase Storage Error: ${uploadError.message}`,
        },
        { status: 500 }
      );
    }
    if (!uploadData?.path) {
      console.error(
        "[API Upload Doc] Upload ok but response missing path:",
        uploadData
      );
      return NextResponse.json(
        {
          success: false,
          message: "Error processing storage result (missing path).",
        },
        { status: 500 }
      );
    }

    const { data: urlData } = supabaseAdmin.storage
      .from(bucketName)
      .getPublicUrl(storagePath);
    const publicUrl = urlData?.publicUrl;

    if (!publicUrl) {
      console.warn(
        `[API Upload Doc] Could not get public URL for path ${storagePath}.`
      );
      await supabaseAdmin.storage
        .from(bucketName)
        .remove([storagePath])
        .catch((e) => console.error("Rollback deletion failed", e));
      return NextResponse.json(
        {
          success: false,
          message: "Could not retrieve public URL after upload.",
        },
        { status: 500 }
      );
    }

    const dataToSave = {
      userId: userId,
      fileName: desiredFileName.trim(),
      documentUrl: publicUrl, 
    };

    let newDocument: { id: string };
    try {
      newDocument = await prisma.document.create({ data: dataToSave });
    } catch (dbError: unknown) {
      console.error(`Prisma DB Create Error for user ${userId}:`, dbError);
      if (storagePath) {
        console.warn(
          `Attempting to delete orphaned file due to DB error: ${storagePath}`
        );
        await supabaseAdmin.storage.from(bucketName).remove([storagePath]);
      }
      return NextResponse.json(
        {
          success: false,
          message: "Error saving document information to database.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Document uploaded and saved successfully!",
        documentId: newDocument.id,
        fileName: dataToSave.fileName,
        documentUrl: publicUrl,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Unexpected Error in Document Upload API:", error);
    if (
      error instanceof Error &&
      error.message.includes("request body size exceeded")
    ) {
      return NextResponse.json(
        {
          success: false,
          message: `File size likely exceeds server limit. Max allowed: ${
            maxSize / 1024 / 1024
          }MB`,
        },
        { status: 413 }
      );
    }
    return NextResponse.json(
      { success: false, message: "Internal server error." },
      { status: 500 }
    );
  } finally {
    await prisma
      .$disconnect()
      .catch((e) => console.error("Error disconnecting Prisma:", e));
  }
}
