// app/api/upload-image/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const imagesBucketName = process.env.SUPABASE_IMAGES_BUCKET;
const JWT_SECRET = process.env.JWT_SECRET;

const allowedImageTypes = [
    'image/jpeg', // .jpg, .jpeg
    'image/png',  // .png
    'image/gif',  // .gif
    'image/webp', // .webp
    'image/svg+xml', // .svg
];
const maxImageSize = 10 * 1024 * 1024; 

if (!supabaseUrl || !supabaseServiceKey || !JWT_SECRET || !imagesBucketName) {
    console.error("CRITICAL ERROR: Missing Environment Variables for Image Upload API.");
}
const supabaseAdmin = createClient(supabaseUrl!, supabaseServiceKey!);

interface JwtPayload { userId: string;}

export async function POST(req: NextRequest) {
  if (!supabaseUrl || !supabaseServiceKey || !JWT_SECRET || !imagesBucketName) {
    return NextResponse.json({ message: 'Server configuration error.' }, { status: 500 });
  }

  let userId: string;
  try {
    const cookieStore = cookies();
    const tokenCookie = (await cookieStore).get('session_token'); 
    if (!tokenCookie?.value) {
       return NextResponse.json({ message: 'Authentication required.' }, { status: 401 });
    }
    const payload = jwt.verify(tokenCookie.value, JWT_SECRET) as JwtPayload;
     if (!payload?.userId) throw new Error('Invalid token payload.');
    userId = payload.userId;
    console.log(`[API Upload Image] User ${userId} starting upload.`);
  } catch (authError: any) {
    console.error("[API Upload Image] Authentication failed:", authError.message);
    return NextResponse.json({ message: 'Unauthorized or invalid session.' }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null; 

    if (!file) {
      return NextResponse.json({ message: 'No file provided.' }, { status: 400 });
    }

    console.log(`[API Upload Image] Validating file: Name=${file.name}, Size=${file.size}, Type=${file.type}`);

    if (!allowedImageTypes.includes(file.type)) {
      console.warn(`[API Upload Image] Invalid type for user ${userId}: ${file.type}`);
      return NextResponse.json({ message: `Invalid image file type. Allowed: ${allowedImageTypes.join(', ')}` }, { status: 400 });
    }

    if (file.size > maxImageSize) {
      console.warn(`[API Upload Image] File too large for user ${userId}: ${file.size}`);
      return NextResponse.json({ message: `Image size exceeds limit (${maxImageSize / 1024 / 1024}MB).` }, { status: 413 });
    }

    const fileExtension = path.extname(file.name);
    const storagePath = `${userId}/${uuidv4()}${fileExtension}`;
    console.log(`[API Upload Image] Storage path prepared for user ${userId}: ${storagePath}`);

    const fileBuffer = await file.arrayBuffer();
    console.log(`[API Upload Image] Uploading to bucket '${imagesBucketName}', path: ${storagePath}...`);

    const { data: uploadData, error: uploadError } = await supabaseAdmin.storage
      .from(imagesBucketName) 
      .upload(storagePath, fileBuffer, {
          contentType: file.type,
          upsert: false, 
      });

    if (uploadError) {
      console.error(`[API Upload Image] Supabase Storage error for user ${userId}:`, uploadError);
      return NextResponse.json({ message: `Storage Error: ${uploadError.message}` }, { status: 500 });
    }

     if (!uploadData?.path) {
        console.error('[API Upload Image] Upload ok but response missing path:', uploadData);
         // Cố gắng xóa file nếu upload thành công nhưng không lấy được path
         await supabaseAdmin.storage.from(imagesBucketName).remove([storagePath]).catch(e => console.error("Rollback deletion failed", e));
        return NextResponse.json({ message: 'Error processing storage result.' }, { status: 500 });
     }
    console.log(`[API Upload Image] Upload Success for user ${userId}. Path: ${uploadData.path}`);

    console.log(`[API Upload Image] Getting Public URL for: ${storagePath}`);
    const { data: urlData } = supabaseAdmin.storage
        .from(imagesBucketName)
        .getPublicUrl(storagePath);

    if (!urlData?.publicUrl) {
        console.warn(`[API Upload Image] Could not get public URL for ${storagePath}. File might be uploaded.`);
         await supabaseAdmin.storage.from(imagesBucketName).remove([storagePath]).catch(e => console.error("Rollback deletion failed", e));
         return NextResponse.json({ message: 'Could not retrieve public URL after upload.' }, { status: 500 });
    }
    const publicUrl = urlData.publicUrl;
    console.log(`[API Upload Image] Public URL: ${publicUrl}`);

    return NextResponse.json({
        message: 'Image uploaded successfully!',
        imageUrl: publicUrl, 
    }, { status: 200 });

  } catch (error: any) {
    console.error('[API Upload Image] UNEXPECTED ERROR:', error);
    return NextResponse.json({ message: 'An unexpected internal server error occurred.' }, { status: 500 });
  }
}