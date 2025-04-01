// biome-ignore lint/style/useImportType: <explanation>
import { NextResponse, NextRequest } from "next/server";
import { cookies } from "next/headers";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import jwt from "jsonwebtoken";

import { prisma } from "@/lib/prisma";

interface JwtPayload {
  userId: string;
  [key: string]: any;
}

async function authenticateAndGetUserId(): Promise<{
  userId: string | null;
  errorResponse: NextResponse | null;
}> {
  const JWT_SECRET = process.env.JWT_SECRET;
  if (!JWT_SECRET) {
    console.error(
      "CRITICAL ERROR: JWT_SECRET is not configured in environment variables."
    );
    return {
      userId: null,
      errorResponse: NextResponse.json(
        { message: "Server configuration error." },
        { status: 500 }
      ),
    };
  }
  try {
    const cookieStore = cookies();
    const tokenCookie = (await cookieStore).get("session_token");
    if (!tokenCookie?.value) {
      return {
        userId: null,
        errorResponse: NextResponse.json(
          { message: "Authentication required." },
          { status: 401 }
        ),
      };
    }
    const token = tokenCookie.value;
    try {
      const payload = jwt.verify(token, JWT_SECRET) as JwtPayload;
      if (payload && typeof payload.userId === "string") {
        return { userId: payload.userId, errorResponse: null };
        // biome-ignore lint/style/noUselessElse: <explanation>
      } else {
        console.warn('JWT payload does not contain "userId" string.');
        return {
          userId: null,
          errorResponse: NextResponse.json(
            { message: "Invalid token payload." },
            { status: 401 }
          ),
        };
      }
    } catch (verifyError: any) {
      // Handles expired or invalid signature etc.
      return {
        userId: null,
        errorResponse: NextResponse.json(
          { message: "Session invalid or expired." },
          { status: 401 }
        ),
      };
    }
  } catch (cookieError) {
    console.error("Error reading authentication cookie:", cookieError);
    return {
      userId: null,
      errorResponse: NextResponse.json(
        { message: "Authentication error." },
        { status: 500 }
      ),
    };
  }
}

// Input validation schema
const sendMessageSchema = z.object({
  receiverId: z.string().min(1, "Receiver ID cannot be empty"),
  content: z
    .string()
    .min(1, "Message content cannot be empty")
    .max(1000, "Message content is too long (max 1000 characters)"),
});

// ==================== SEND MESSAGE (POST) ====================
export async function POST(request: NextRequest) {
  let senderId: string | null = null;

  try {
    const authResult = await authenticateAndGetUserId();
    if (authResult.errorResponse) {
      return authResult.errorResponse;
    }
    senderId = authResult.userId;

    let body: any;
    try {
      body = await request.json();
    } catch (parseError: any) {
      console.error(
        "[API MESSAGES POST] Error parsing JSON body:",
        parseError.message
      );
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 }
      );
    }
    const validation = sendMessageSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid data.", issues: validation.error.format() },
        { status: 400 }
      );
    }
    const { receiverId, content } = validation.data;
    if (senderId === receiverId) {
      return NextResponse.json(
        { error: "Cannot send message to yourself." },
        { status: 400 }
      );
    }

    try {
      const [senderExists, receiverExists] = await Promise.all([
        prisma.user.findUnique({
          where: { id: senderId! },
          select: { id: true },
        }),
        prisma.user.findUnique({
          where: { id: receiverId },
          select: { id: true },
        }),
      ]);

      if (!senderExists) {
        console.error(
          `[API MESSAGES POST] CRITICAL: Sender ID ${senderId} from token not found in DB.`
        );
        return NextResponse.json({ error: "Invalid sender." }, { status: 400 });
      }
      if (!receiverExists) {
        console.warn(
          `[API MESSAGES POST] Receiver ID ${receiverId} not found.`
        );
        return NextResponse.json(
          { error: `Receiver (ID: ${receiverId}) not found.` },
          { status: 400 }
        );
      }
    } catch (userCheckError) {
      console.error(
        "[API MESSAGES POST] Error checking user existence:",
        userCheckError
      );
      return NextResponse.json(
        { error: "Error verifying user information." },
        { status: 500 }
      );
    }

    const messageData = { senderId: senderId!, receiverId, content };
    let newMessage;
    try {
      newMessage = await prisma.message.create({
        data: messageData,
        include: {
          sender: { select: { id: true, fullName: true, avatarUrl: true } },
        },
      });
    } catch (prismaCreateError: any) {
      console.error(
        "[API MESSAGES POST] Prisma error creating message:",
        prismaCreateError
      );
      if (
        prismaCreateError instanceof Prisma.PrismaClientKnownRequestError &&
        prismaCreateError.code === "P2003"
      ) {
        return NextResponse.json(
          { error: "Failed to create message due to related data issue." },
          { status: 400 }
        );
      }
      throw prismaCreateError;
    }

    return NextResponse.json(newMessage, { status: 201 });
  } catch (error: any) {
    console.error("[API MESSAGES POST] Unhandled error:", error);
    return NextResponse.json(
      { error: "An unexpected server error occurred." },
      { status: 500 }
    );
  }
}

// ==================== FETCH MESSAGES (GET) ====================
export async function GET(request: NextRequest) {
  let userId: string | null = null;
  console.log("\n[API MESSAGES GET] Received request.");

  try {
    // 1. Authenticate
    console.log("[API MESSAGES GET] Step 1: Authenticating...");
    const authResult = await authenticateAndGetUserId();
    if (authResult.errorResponse) {
      console.log("[API MESSAGES GET] Authentication failed.");
      return authResult.errorResponse;
    }
    userId = authResult.userId;
    console.log(`[API MESSAGES GET] Authenticated as userId: ${userId}`);

    console.log("[API MESSAGES GET] Step 2: Parsing query params...");
    const { searchParams } = request.nextUrl;
    const receiverId = searchParams.get("receiverId");
    const limitParam = searchParams.get("limit");
    const cursor = searchParams.get("cursor");
    console.log(
      `[API MESSAGES GET] Params - receiverId: ${receiverId}, limit: ${limitParam}, cursor: ${cursor}`
    );

    if (!receiverId) {
      console.log("[API MESSAGES GET] Missing receiverId.");
      return NextResponse.json(
        { error: "Missing required query parameter: receiverId" },
        { status: 400 }
      );
    }

    const limit = limitParam ? parseInt(limitParam) : 30;
    if (isNaN(limit) || limit <= 0 || limit > 100) {
      console.log(`[API MESSAGES GET] Invalid limit: ${limitParam}`);
      return NextResponse.json(
        { error: "Invalid limit parameter (must be 1-100)." },
        { status: 400 }
      );
    }
    console.log(`[API MESSAGES GET] Parsed limit: ${limit}`);

    const queryOptions: Prisma.MessageFindManyArgs = {
      take: limit,
      where: {
        OR: [
          { senderId: userId!, receiverId: receiverId },
          { senderId: receiverId, receiverId: userId! },
        ],
      },
      include: {
        sender: { select: { id: true, fullName: true, avatarUrl: true } },
      },
      orderBy: {
        sentAt: "desc",
      },
    };
    if (cursor) {
      queryOptions.skip = 1;
      queryOptions.cursor = { id: cursor };
    }
    console.log(
      "[API MESSAGES GET] Step 3: Prepared Prisma query options:",
      JSON.stringify(queryOptions)
    );

    let messages: any[] = [];
    try {
      console.log("[API MESSAGES GET] Executing prisma.message.findMany...");
      messages = await prisma.message.findMany(queryOptions);
      console.log(
        `[API MESSAGES GET] Fetched ${messages.length} messages successfully.`
      );
    } catch (prismaFindError: any) {
      console.error("[API MESSAGES GET] PRISMA FINDMANY ERROR:");
      console.error("Error Type:", typeof prismaFindError);
      if (prismaFindError instanceof Prisma.PrismaClientKnownRequestError) {
        console.error("Prisma Known Request Error Code:", prismaFindError.code);
        console.error("Prisma Error Meta:", prismaFindError.meta);
      } else if (
        prismaFindError instanceof Prisma.PrismaClientValidationError
      ) {
        console.error("Prisma Validation Error:", prismaFindError.message);
      } else if (
        prismaFindError instanceof Prisma.PrismaClientInitializationError
      ) {
        console.error(
          "Prisma Initialization Error Code:",
          prismaFindError.errorCode
        );
        console.error(
          "Prisma Initialization Error Message:",
          prismaFindError.message
        );
      }
      if (prismaFindError.message)
        console.error("Error Message:", prismaFindError.message);
      if (
        prismaFindError.code &&
        !(prismaFindError instanceof Prisma.PrismaClientKnownRequestError)
      )
        console.error(
          "Error Code (Non-Prisma Specific):",
          prismaFindError.code
        );
      if (prismaFindError.stack)
        console.error("Error Stack:", prismaFindError.stack);
      console.error(
        "Raw Prisma Error Object:",
        JSON.stringify(prismaFindError, null, 2)
      );
      console.error("!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!");
      throw prismaFindError;
    }

    let nextCursor = null;
    if (messages.length === limit) {
      nextCursor = messages[messages.length - 1].id;
    }
    console.log(
      `[API MESSAGES GET] Step 5: Determined nextCursor: ${nextCursor}`
    );

    console.log("[API MESSAGES GET] Returning successful response.");
    return NextResponse.json({
      items: messages.reverse(),
      nextCursor: nextCursor,
    });
  } catch (error: any) {
    console.error("-----------------------------------------");
    console.error("[API MESSAGES GET] CAUGHT ERROR (FINAL BLOCK)!");
    console.error("Final Error Type:", typeof error);
    if (error && error.message)
      console.error("Final Error Message:", error.message);
    if (error && error.code) console.error("Final Error Code:", error.code);
    console.error("-----------------------------------------");

    return NextResponse.json(
      { error: "An unexpected server error occurred while fetching messages." },
      { status: 500 }
    );
  }
}

// TODO: REMOVE CURSOR