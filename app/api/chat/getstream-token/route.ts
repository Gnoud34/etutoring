// app/api/chat/getstream-token/route.ts
import { NextResponse, NextRequest } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { StreamChat } from "stream-chat";
import { prisma } from "@/lib/prisma"; // Đảm bảo đường dẫn đúng

interface JwtPayload {
  userId: string;
  [key: string]: any;
}

// --- Hàm xác thực JWT và lấy User Info (đơn giản hơn, chỉ cần ID) ---
// Tách riêng để có thể dùng lại logic xác thực cơ bản
async function getVerifiedUserId(): Promise<string | null> {
    const JWT_SECRET = process.env.JWT_SECRET;
     if (!JWT_SECRET) return null; // Lỗi cấu hình

    try {
        const cookieStore = cookies();
        const tokenCookie = (await cookieStore).get("session_token");
        if (!tokenCookie?.value) return null; // Chưa đăng nhập

        const token = tokenCookie.value;
        const payload = jwt.verify(token, JWT_SECRET) as JwtPayload;

        if (payload && typeof payload.userId === 'string') {
            // Không cần query DB ở đây nữa nếu chỉ cần ID để tạo token
            // API me đã làm việc đó rồi. Bước upsert sẽ cần thông tin user.
            return payload.userId;
        }
        return null; // Payload không hợp lệ
    } catch (error) {
        console.error("[Getstream Token Auth] Verification failed:", error);
        return null; // Token không hợp lệ hoặc hết hạn
    }
}


// --- API Handler ---
export async function GET(request: NextRequest) {
  const apiKey = process.env.NEXT_PUBLIC_STREAM_API_KEY;
  const apiSecret = process.env.STREAM_SECRET;

  if (!apiKey || !apiSecret) {
    console.error("[Getstream Token API] Stream API Key or Secret not configured.");
    return NextResponse.json({ message: "Chat server configuration error." }, { status: 500 });
  }

  // 1. Xác thực người dùng và lấy userId
  const userId = await getVerifiedUserId();

  if (!userId) {
     // Nếu không xác thực được, trả lỗi 401
    return NextResponse.json({ message: "Authentication required." }, { status: 401 });
  }

  try {
    // Lấy thông tin user từ DB để Upsert lên Stream
    // Chúng ta cần thông tin này để đảm bảo user trên Stream có name/avatar
    const user = await prisma.user.findUnique({
         where: { id: userId },
         select: { id: true, fullName: true, avatarUrl: true }
    });

    if (!user) {
         // Trường hợp cực hiếm: userId trong token hợp lệ nhưng không có trong DB?
         console.error(`[Getstream Token API] User ${userId} valid in token but not found in DB for upsert.`);
        return NextResponse.json({ message: "User inconsistency." }, { status: 500 });
    }


    // 2. Khởi tạo Stream Server Client
    const serverClient = StreamChat.getInstance(apiKey, apiSecret);

    // 3. Đồng bộ thông tin user lên Stream (Upsert)
    await serverClient.upsertUser({
      id: user.id, // Dùng userId đã xác thực
      name: user.fullName,
      image: user.avatarUrl || undefined,
    });

    // 4. Tạo Stream Token cho user này
    const token = serverClient.createToken(user.id);

    // 5. Trả token về cho client
    return NextResponse.json({ token });

  } catch (error) {
    console.error("[Getstream Token API] Error processing Getstream token:", error);
    return NextResponse.json({ message: "Could not generate chat token." }, { status: 500 });
  }
}