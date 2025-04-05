import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { v4 as uuidv4 } from "uuid";
import path from "node:path";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { format } from "date-fns";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const imagesBucketName = process.env.SUPABASE_IMAGES_BUCKET || "images";
const JWT_SECRET = process.env.JWT_SECRET;

const allowedImageTypes = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "image/svg+xml",
];
const maxImageSize = 10 * 1024 * 1024; // 10MB

if (!supabaseUrl || !supabaseServiceKey || !JWT_SECRET) {
  console.error(
    "CRITICAL ERROR: Missing Supabase URL/Service Key or JWT Secret in env for Image Upload API."
  );
}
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
    console.error("[API Upload Image] JWT_SECRET missing.");
    return null;
  }
  try {
    const cookieStore = cookies();
    const tokenCookie = (await cookieStore).get("session_token");
    if (!tokenCookie?.value) return null;
    const payload = jwt.verify(tokenCookie.value, JWT_SECRET) as JwtPayload;
    return payload?.userId ?? null;
  } catch (error) {
    console.error("[API Upload Image] Token verification failed:", error);
    return null;
  }
}

export async function POST(req: NextRequest) {
  if (!supabaseUrl || !supabaseServiceKey || !imagesBucketName || !JWT_SECRET) {
    return NextResponse.json(
      { message: "Server configuration error." },
      { status: 500 }
    );
  }

  let userId: string;
  try {
    userId = (await getVerifiedUserIdFromCookie()) ?? "";
    if (!userId) {
      return NextResponse.json(
        { message: "Authentication required." },
        { status: 401 }
      );
    }
  } catch {
    return NextResponse.json(
      { message: "Authentication failed." },
      { status: 401 }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { message: "No file provided." },
        { status: 400 }
      );
    }

    if (!allowedImageTypes.includes(file.type)) {
      return NextResponse.json(
        {
          message: `Invalid image file type. Allowed: ${allowedImageTypes.join(
            ", "
          )}`,
        },
        { status: 400 }
      );
    }

    if (file.size > maxImageSize) {
      return NextResponse.json(
        {
          message: `Image file size exceeds limit (${
            maxImageSize / 1024 / 1024
          }MB).`,
        },
        { status: 413 }
      );
    }

    const fileExtension = path.extname(file.name);
    const now = new Date();
    const dateFolder = format(now, "dd-MM-yyyy");
    const uniqueFileName = uuidv4();
    const storagePath = `${dateFolder}/${uniqueFileName}${fileExtension}`;

    const fileBuffer = await file.arrayBuffer();

    const { data: uploadData, error: uploadError } = await supabaseAdmin.storage
      .from(imagesBucketName)
      .upload(storagePath, fileBuffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      console.error(
        `Supabase Storage upload error for user ${userId}:`,
        uploadError
      );
      return NextResponse.json(
        { message: `Storage Error: ${uploadError.message}` },
        { status: 500 }
      );
    }

    if (!uploadData?.path) {
      console.error(
        "[API Upload Image] Upload ok but response missing path:",
        uploadData
      );
      await supabaseAdmin.storage
        .from(imagesBucketName)
        .remove([storagePath])
        .catch((e) => console.error("Rollback deletion failed", e));
      return NextResponse.json(
        { message: "Error processing storage result." },
        { status: 500 }
      );
    }

    const { data: urlData } = supabaseAdmin.storage
      .from(imagesBucketName)
      .getPublicUrl(storagePath);

    if (!urlData?.publicUrl) {
      console.warn(
        `[API Upload Image] Could not get public URL for path ${storagePath}.`
      );
      await supabaseAdmin.storage
        .from(imagesBucketName)
        .remove([storagePath])
        .catch((e) => console.error("Rollback deletion failed", e));
      return NextResponse.json(
        { message: "Could not retrieve public URL after upload." },
        { status: 500 }
      );
    }
    const publicUrl = urlData.publicUrl;

    return NextResponse.json(
      {
        message: "Image uploaded successfully!",
        imageUrl: publicUrl,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error("[API Upload Image] UNEXPECTED ERROR:", error);
    if (error instanceof Error && error.message.includes("request body size exceeded")) {
      return NextResponse.json(
        {
          message: `Image file size is too large (potential server limit). Max allowed: ${
            maxImageSize / 1024 / 1024
          }MB`,
        },
        { status: 413 }
      );
    }
    return NextResponse.json(
      { message: "An unexpected internal server error occurred." },
      { status: 500 }
    );
  }
}
