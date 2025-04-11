import { type NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client"; 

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
    console.error("[API Schedule Edit] JWT_SECRET missing.");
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
    console.warn("[API Schedule Edit] JWT payload missing userId or role");
    return null;
  } catch (error) {
    console.error("[API Schedule Edit] Token verification failed:", error);
    return null;
  }
}

const slotTimes: { [key: number]: { start: string; end: string } } = {
  1: { start: "07:10", end: "08:40" },
  2: { start: "08:50", end: "10:20" },
  3: { start: "10:30", end: "12:00" },
  4: { start: "12:50", end: "14:20" },
  5: { start: "14:30", end: "16:00" },
  6: { start: "16:10", end: "17:40" },
  7: { start: "17:50", end: "19:20" },
  8: { start: "19:30", end: "21:00" },
};
const HANOI_TIMEZONE_OFFSET = "+07:00";
const DAILY_API_URL = "https://api.daily.co/v1/rooms";

const uuidSchema = z.string().uuid("Invalid ID format.");

const editScheduleSchema = z
  .object({
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format (YYYY-MM-DD required)")
      .optional(),
    slot: z
      .number()
      .int()
      .min(1)
      .max(8, "Slot must be between 1 and 8")
      .optional(),
    note: z.string().max(500).nullable().optional(),
    // tutorStudentId is removed as per request
  })
  .partial()
  .superRefine((data, ctx) => {
    if (data.date !== undefined && data.slot === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Slot is required when date is provided.",
        path: ["slot"],
      });
    }
    if (data.slot !== undefined && data.date === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Date is required when slot is provided.",
        path: ["date"],
      });
    }
  })
  .refine(
    (data) =>
      data.date !== undefined ||
      data.slot !== undefined ||
      data.note !== undefined,
    {
      message:
        "At least one field (note, or date and slot together) must be provided for update.",
    }
  );

export async function POST(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const scheduleId = searchParams.get("id");

  if (!scheduleId) {
    return NextResponse.json(
      { success: false, message: "Missing 'id' query parameter." },
      { status: 400 }
    );
  }
  const idValidation = uuidSchema.safeParse(scheduleId);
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
  const validatedScheduleId = idValidation.data;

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

  let validatedBodyData: z.infer<typeof editScheduleSchema>;
  try {
    const body = await request.json();
    const validationResult = editScheduleSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid data provided.",
          errors: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }
    validatedBodyData = validationResult.data;
  } catch (error) {
    return NextResponse.json(
      { success: false, message: "Invalid request body.", error },
      { status: 400 }
    );
  }

  try {
    const existingSchedule = await prisma.schedule.findUnique({
      where: { id: validatedScheduleId },
      select: { tutorStudentId: true }, // Need this for conflict check
    });

    if (!existingSchedule) {
      return NextResponse.json(
        { success: false, message: "Schedule not found." },
        { status: 404 }
      );
    }

    const updateData: Prisma.ScheduleUpdateInput = {};
    let newStartTime: Date | null = null;
    let newEndTime: Date | null = null;
    let newMeetUrl: string | null = null;

    // Handle Date/Slot change and generate new Meet Link
    if (validatedBodyData.date && validatedBodyData.slot) {
      const slotInfo = slotTimes[validatedBodyData.slot];
      const startTimeISO = `${validatedBodyData.date}T${slotInfo.start}:00${HANOI_TIMEZONE_OFFSET}`;
      const endTimeISO = `${validatedBodyData.date}T${slotInfo.end}:00${HANOI_TIMEZONE_OFFSET}`;
      newStartTime = new Date(startTimeISO);
      newEndTime = new Date(endTimeISO);

      if (Number.isNaN(newStartTime.getTime()) || Number.isNaN(newEndTime.getTime())) {
        return NextResponse.json(
          {
            success: false,
            message: "Failed to construct valid date/time from input.",
          },
          { status: 400 }
        );
      }

      updateData.startTime = newStartTime;
      updateData.endTime = newEndTime;

      const DAILY_API_KEY = process.env.DAILY_API_KEY;
      if (!DAILY_API_KEY) {
        throw new Error("Daily API Key configuration missing.");
      }

      const nbfTimestamp = Math.floor(newStartTime.getTime() / 1000);
      const expiryTimestamp = Math.floor(newEndTime.getTime() / 1000) + 60 * 60;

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
        throw new Error(
          dailyData?.error?.message ||
            dailyData?.info ||
            `Daily API failed with status ${dailyResponse.status}`
        );
      }
      newMeetUrl = dailyData.url;
      if (!newMeetUrl) {
        throw new Error("Failed to get new meeting link from Daily.co.");
      }
      updateData.meetingUrl = newMeetUrl;

      // Check for conflict with new time slot
      const conflictingSchedule = await prisma.schedule.findFirst({
        where: {
          id: { not: validatedScheduleId },
          tutorStudentId: existingSchedule.tutorStudentId,
          startTime: newStartTime,
          endTime: newEndTime,
        },
        select: { id: true },
      });
      if (conflictingSchedule) {
        return NextResponse.json(
          {
            success: false,
            message:
              "This tutor/student pair already has a schedule at the new selected date and slot.",
          },
          { status: 409 }
        );
      }
    }

    if (validatedBodyData.note !== undefined) {
      updateData.note = validatedBodyData.note;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { success: false, message: "No changes provided for update." },
        { status: 400 }
      );
    }

    const updatedSchedule = await prisma.schedule.update({
      where: { id: validatedScheduleId },
      data: updateData,
      include: {
        tutorStudent: {
          include: {
            Tutor: { select: { id: true, fullName: true, avatarUrl: true } },
            Student: { select: { id: true, fullName: true, avatarUrl: true } },
          },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Schedule updated successfully.",
        data: updatedSchedule,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error(`Error updating schedule ${validatedScheduleId}:`, error);
    let statusCode = 500;
    let message =
      (error instanceof Error ? error.message : "An error occurred while updating the schedule.");
    if (error instanceof Error && error.message?.includes("Daily API Key")) statusCode = 500;
    else if (error instanceof Error && error.message?.includes("Daily API failed")) statusCode = 502;
    else if (error instanceof Error && error.message?.includes("Failed to get new meeting link"))
      statusCode = 502;
    else if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      statusCode = 404; // Record to update not found
      message = "Schedule not found (perhaps already deleted).";
    }
    return NextResponse.json(
      { success: false, message: message },
      { status: statusCode }
    );
  }
}