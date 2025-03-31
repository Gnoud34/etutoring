/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient(); 

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const bucketName = process.env.SUPABASE_DOCUMENTS_BUCKET;
const JWT_SECRET = process.env.JWT_SECRET;

const supabaseAdmin = createClient(supabaseUrl!, supabaseServiceKey!);

interface JwtPayload { userId: string; }

export async function POST(req: NextRequest) {
  if (!supabaseUrl || !supabaseServiceKey || !bucketName || !JWT_SECRET) {
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }

  let userId: string;
  try {
    const cookieStore = cookies();
    const tokenCookie = (await cookieStore).get('session_token');
    if (!tokenCookie?.value) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    const token = tokenCookie.value;
    const payload = jwt.verify(token, JWT_SECRET) as JwtPayload;
    userId = payload.userId;
    console.log(`User ${userId} is uploading document.`); 
  } catch {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  let storagePath: string | null = null; 
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const desiredFileName = formData.get('desiredFileName') as string | null;

    if (!file) return NextResponse.json({ message: 'Cannot found file.' }, { status: 400 });
    if (!desiredFileName?.trim()) return NextResponse.json({ message: 'Please enter file name.' }, { status: 400 });

    const allowedTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // docx
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // xlsx
        'application/vnd.ms-powerpoint',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation', // pptx
        'text/plain', // txt
    ];
    const maxSize = 50 * 1024 * 1024; // 50MB
    console.log(`[UPLOAD_DEBUG] Validating file: ${file.name}, size: ${file.size}, type: ${file.type}`);
    if (!allowedTypes.includes(file.type)) { /* ... */ return NextResponse.json({ message: `Invalid file type` }, { status: 400 }); }
    if (file.size > maxSize) { /* ... */ return NextResponse.json({ message: `File size is too large` }, { status: 413 }); }
    // --- ---

    const originalFileName = file.name; 
    const fileExtension = path.extname(originalFileName);
    const uniqueFileNameInStorage = `${uuidv4()}${fileExtension}`;
    storagePath = uniqueFileNameInStorage; 

    console.log(`[UPLOAD_DEBUG] Uploading to Storage. Path: ${storagePath}`);
    const fileBuffer = await file.arrayBuffer();

    const { data: uploadData, error: uploadError } = await supabaseAdmin.storage
      .from(bucketName)
      .upload(storagePath, fileBuffer, { contentType: file.type });

    if (uploadError) {
      console.error(`!!! Supabase Upload Error for user ${userId}:`, uploadError);
      storagePath = null; 
      return NextResponse.json({ message: `Lỗi Supabase Storage: ${uploadError.message}` }, { status: 500 });
    }
     if (!uploadData || uploadData.path !== storagePath) { // Kiểm tra path trả về
        console.error('[UPLOAD_ERROR] Upload succeeded but path mismatch or missing:', uploadData);
        return NextResponse.json({ message: 'Error processing upload result from storage.' }, { status: 500 });
     }
    console.log('[UPLOAD_DEBUG] Supabase Upload Success Data:', JSON.stringify(uploadData, null, 2));

    // Lấy Public URL
    console.log(`[UPLOAD_DEBUG] Getting Public URL for path: ${storagePath}`);
    const { data: urlData } = supabaseAdmin.storage.from(bucketName).getPublicUrl(storagePath);
    const publicUrl = urlData?.publicUrl;
    console.log(`[UPLOAD_DEBUG] Public URL: ${publicUrl}`);

    const dataToSave = {
      userId: userId,
      fileName: desiredFileName.trim(),
      documentUrl: publicUrl || `storage_path:${storagePath}`, 
    };
    console.log('[UPLOAD_DEBUG] Data to save in DB:', JSON.stringify(dataToSave, null, 2));
    console.log('[UPLOAD_DEBUG] Calling prisma.document.create...'); 

    let newDocument; 
    try {
      newDocument = await prisma.document.create({ data: dataToSave });
      console.log(`[PRISMA_SUCCESS] Document DB record created for user ${userId}: ${newDocument.id}`);

    } catch (dbError: any) {
      console.error(`!!! PRISMA DB CREATE Error for user ${userId}:`, dbError); 
      console.error(`[PRISMA_ERROR_DETAILS] Name: ${dbError.name}`);
      console.error(`[PRISMA_ERROR_DETAILS] Code: ${dbError.code}`);
      console.error(`[PRISMA_ERROR_DETAILS] Message: ${dbError.message}`);
      console.error(`[PRISMA_ERROR_DETAILS] Meta: ${JSON.stringify(dbError.meta)}`); 
      console.error(`[PRISMA_ERROR_DETAILS] Stack: ${dbError.stack}`);

      // Cố gắng xóa file đã upload nếu lưu DB lỗi
      if (storagePath) {
          console.warn(`Attempting to delete orphaned file due to DB error: ${storagePath}`);
          await supabaseAdmin.storage.from(bucketName).remove([storagePath]);
          console.log(`Orphaned file deletion attempt finished for ${storagePath}`);
      }
      return NextResponse.json({ message: 'Error saving document information to database.' }, { status: 500 });
    }

    return NextResponse.json({
        message: 'Tài liệu upload và lưu thành công!',
        documentId: newDocument.id, 
        fileName: dataToSave.fileName,
        documentUrl: publicUrl || null
    }, { status: 200 });
    // --- ---

  } catch (error) {
    console.error('!!! UNEXPECTED ERROR in Upload API Processing (Outer Catch):', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  } finally {
     await prisma.$disconnect().catch(e => console.error("Error disconnecting Prisma:", e));
  }
}