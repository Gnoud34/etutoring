import { type NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { StreamChat } from "stream-chat";
import { prisma } from "@/lib/prisma";

interface JwtPayload {
  userId: string;
  [key: string]: unknown;
}

async function getVerifiedUserIdFromCookie(): Promise<string | null> {
  const JWT_SECRET = process.env.JWT_SECRET;
  if (!JWT_SECRET) {
    console.error("[Getstream Token Auth] JWT_SECRET missing.");
    return null;
  }

  try {
    const cookieStore = cookies();
    const tokenCookie = (await cookieStore).get("session_token");
    if (!tokenCookie?.value) return null;
    const token = tokenCookie.value;
    const payload = jwt.verify(token, JWT_SECRET) as JwtPayload;

    if (payload && typeof payload.userId === "string") {
      return payload.userId;
    }
    console.warn("[Getstream Token Auth] Invalid JWT payload structure.");
    return null;
  } catch (error) {
    console.error("[Getstream Token Auth] Verification failed:", error);
    return null;
  }
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function GET(request: NextRequest) {
  const apiKey = process.env.NEXT_PUBLIC_STREAM_API_KEY;
  const apiSecret = process.env.STREAM_SECRET;

  if (!apiKey || !apiSecret) {
    console.error(
      "[Getstream Token API] Stream API Key or Secret not configured."
    );
    return NextResponse.json(
      { success: false, message: "Chat server configuration error." },
      { status: 500 }
    );
  }

  const userId = await getVerifiedUserIdFromCookie();

  if (!userId) {
    return NextResponse.json(
      { success: false, message: "Authentication required." },
      { status: 401 }
    );
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, fullName: true, avatarUrl: true },
    });

    if (!user) {
      console.error(
        `[Getstream Token API] User ${userId} from valid token not found in DB.`
      );
      return NextResponse.json(
        { success: false, message: "User associated with token not found." },
        { status: 404 }
      );
    }

    const serverClient = StreamChat.getInstance(apiKey, apiSecret);

    await serverClient.upsertUser({
      id: user.id,
      name: user.fullName ?? undefined, 
      image: user.avatarUrl ?? undefined, 
    });

    const token = serverClient.createToken(user.id);

    return NextResponse.json({ token }); 
  } catch (error) {
    console.error(
      "[Getstream Token API] Error processing Getstream token:",
      error
    );
    return NextResponse.json(
      { success: false, message: "Could not generate chat token." },
      { status: 500 }
    );
  }
}
