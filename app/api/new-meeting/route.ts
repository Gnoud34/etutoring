import { type NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { z } from "zod";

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
  const JWT_SECRET = process.env.JWT_SECRET;
  if (!JWT_SECRET) {
    console.error("[API Daily Create] JWT_SECRET missing.");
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
    console.warn("[API Daily Create] JWT payload missing userId or role");
    return null;
  } catch (error) {
    console.error("[API Daily Create] Token verification failed:", error);
    return null;
  }
}

const createMeetingSchema = z
  .object({
    startTime: z
      .number({
        required_error: "startTime is required (Unix timestamp in seconds)",
      })
      .int("startTime must be an integer")
      .positive("startTime must be positive"),
    endTime: z
      .number({
        required_error: "endTime is required (Unix timestamp in seconds)",
      })
      .int("endTime must be an integer")
      .positive("endTime must be positive"),
    summary: z.string().optional(),
  })
  .refine((data) => data.endTime > data.startTime, {
    message: "End time must be after start time",
    path: ["endTime"],
  })
  .refine((data) => data.endTime - data.startTime > 0, {
    message: "Meeting duration must be positive",
    path: ["endTime"],
  });

const DAILY_API_URL = "https://api.daily.co/v1/rooms";

export async function POST(request: NextRequest) {
  const authInfo = await verifyAndGetAuthInfo();
  if (!authInfo) {
    return NextResponse.json(
      { success: false, message: "Authentication required." },
      { status: 401 }
    );
  }

  if (authInfo.role !== "ADMIN") {
    return NextResponse.json(
      { success: false, message: "Forbidden: Admin privileges required." },
      { status: 403 }
    );
  }

  let validatedData: z.infer<typeof createMeetingSchema>;
  try {
    const body = await request.json();
    const validationResult = createMeetingSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid input data.",
          errors: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }
    validatedData = validationResult.data;
  } catch (error) {
    return NextResponse.json(
      { success: false, message: "Invalid request body.", error },
      { status: 400 }
    );
  }

  const DAILY_API_KEY = process.env.DAILY_API_KEY;
  if (!DAILY_API_KEY) {
    console.error(
      "[API Daily Create] DAILY_API_KEY environment variable is not set."
    );
    return NextResponse.json(
      {
        success: false,
        message: "Server configuration error (Daily API Key).",
      },
      { status: 500 }
    );
  }

  try {
    const nbfTimestamp = validatedData.startTime;
    const expiryTimestamp = validatedData.endTime + 60 * 60;

    const dailyRequestBody = {
      privacy: "public",
      properties: {
        nbf: nbfTimestamp,
        exp: expiryTimestamp,
        enable_chat: true,
        enable_advanced_chat: true,
        enable_emoji_reactions: true,
        enable_noise_cancellation_ui: true,
        enable_recording: "local",
      },
    };

    const dailyResponse = await fetch(DAILY_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${DAILY_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(dailyRequestBody),
    });

    const dailyData = await dailyResponse.json();

    if (!dailyResponse.ok) {
      console.error("Daily API Error Response:", dailyData);
      throw new Error(
        dailyData?.error?.message ||
          dailyData?.info ||
          `Daily API failed with status ${dailyResponse.status}`
      );
    }

    const meetUrl = dailyData.url;
    const roomId = dailyData.id;

    if (!meetUrl) {
      console.error(
        "[API Daily Create] Daily response missing 'url':",
        dailyData
      );
      throw new Error("Failed to get meeting link from Daily.co.");
    }

    return NextResponse.json(
      {
        success: true,
        message: "Daily.co public meeting link generated successfully.",
        meetUrl: meetUrl,
        meetingId: roomId,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("[API Daily Create] Error creating meeting:", error);
    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "An error occurred while creating the meeting link.",
      },
      { status: 500 }
    );
  }
}
