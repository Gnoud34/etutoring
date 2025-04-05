import { type NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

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
    console.error("[API Schedule Add] JWT_SECRET missing.");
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
    console.warn("[API Schedule Add] JWT payload missing userId or role");
    return null;
  } catch (error) {
    console.error("[API Schedule Add] Token verification failed:", error);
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

const addScheduleSchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format (YYYY-MM-DD required)"),
  slot: z.number().int().min(1).max(8, "Slot must be between 1 and 8"),
  meetingUrl: z
    .string()
    .url("Invalid meeting URL")
    .max(2048)
    .nullable()
    .optional(),
  tutorStudentId: z.string().uuid("Invalid tutorStudentId format"),
  note: z.string().max(500).nullable().optional(),
});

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

  let validatedData: z.infer<typeof addScheduleSchema>;
  try {
    const body = await request.json();
    const validationResult = addScheduleSchema.safeParse(body);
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

  const slotInfo = slotTimes[validatedData.slot];
  const startTimeISO = `${validatedData.date}T${slotInfo.start}:00${HANOI_TIMEZONE_OFFSET}`;
  const endTimeISO = `${validatedData.date}T${slotInfo.end}:00${HANOI_TIMEZONE_OFFSET}`;
  const startTime = new Date(startTimeISO);
  const endTime = new Date(endTimeISO);

  if (Number.isNaN(startTime.getTime()) || Number.isNaN(endTime.getTime())) {
    return NextResponse.json(
      {
        success: false,
        message: "Failed to construct valid date/time from input.",
      },
      { status: 400 }
    );
  }

  try {
    const tutorStudentLink = await prisma.tutorStudent.findUnique({
      where: { id: validatedData.tutorStudentId },
      select: { id: true },
    });
    if (!tutorStudentLink) {
      return NextResponse.json(
        {
          success: false,
          message: `TutorStudent link with ID ${validatedData.tutorStudentId} not found.`,
        },
        { status: 404 }
      );
    }

    const existingSchedule = await prisma.schedule.findFirst({
      where: {
        tutorStudentId: validatedData.tutorStudentId,
        startTime: startTime,
        endTime: endTime,
      },
      select: { id: true },
    });

    if (existingSchedule) {
      return NextResponse.json(
        {
          success: false,
          message:
            "A schedule already exists for this tutor/student at the specified date and slot.",
        },
        { status: 409 }
      );
    }

    const newSchedule = await prisma.schedule.create({
      data: {
        startTime: startTime,
        endTime: endTime,
        tutorStudentId: validatedData.tutorStudentId,
        note: validatedData.note,
        meetingUrl: validatedData.meetingUrl,
        attendance: null,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Schedule created successfully.",
        data: newSchedule,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("[API Schedule Add] Error creating schedule:", error);
    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "An error occurred while creating the schedule.",
      },
      { status: 500 }
    );
  }
}
