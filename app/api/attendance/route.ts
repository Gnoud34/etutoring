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
    console.error("[API Attendance] JWT_SECRET missing.");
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
    console.warn("[API Attendance] JWT payload missing userId or role");
    return null;
  } catch (error) {
    console.error("[API Attendance] Token verification failed:", error);
    return null;
  }
}

const uuidSchema = z.string().uuid("Invalid Schedule ID format.");

const updateAttendanceSchema = z.object({
  attendance: z.boolean({
    required_error: "Attendance status (true/false) is required.",
  }),
});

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

  let validatedBodyData: z.infer<typeof updateAttendanceSchema>;
  try {
    const body = await request.json();
    const validationResult = updateAttendanceSchema.safeParse(body);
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
    const schedule = await prisma.schedule.findUnique({
      where: { id: validatedScheduleId },
      select: {
        tutorStudent: {
          select: { tutorId: true },
        },
      },
    });

    if (!schedule) {
      return NextResponse.json(
        { success: false, message: "Schedule not found." },
        { status: 404 }
      );
    }

    const isAdmin = authInfo.role === "ADMIN";
    const isAssignedTutor =
      authInfo.role === "TUTOR" &&
      schedule.tutorStudent?.tutorId === authInfo.userId;

    if (!isAdmin && !isAssignedTutor) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Forbidden: Only the assigned tutor or an admin can mark attendance.",
        },
        { status: 403 }
      );
    }

    const updatedSchedule = await prisma.schedule.update({
      where: { id: validatedScheduleId },
      data: { attendance: validatedBodyData.attendance },
    });

    return NextResponse.json(
      {
        success: true,
        message: `Attendance status set to ${validatedBodyData.attendance}.`,
        data: { attendance: updatedSchedule.attendance },
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error(
      `Error updating attendance for schedule ${validatedScheduleId} by user ${authInfo.userId}:`,
      error
    );
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { success: false, message: "Schedule not found (perhaps deleted)." },
        { status: 404 }
      );
    }
    return NextResponse.json(
      {
        success: false,
        message:
          (error instanceof Error ? error.message : "An error occurred while updating attendance."),
      },
      { status: 500 }
    );
  }
}
