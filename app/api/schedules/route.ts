import { type NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { z } from "zod"; // Import Zod for validation
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client"; // Import Prisma types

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
    console.error("[API Schedule GET] JWT_SECRET missing.");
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
    console.warn("[API Schedule GET] JWT payload missing userId or role");
    return null;
  } catch (error) {
    console.error("[API Schedule GET] Token verification failed:", error);
    return null;
  }
}

const uuidSchema = z.string().uuid("Invalid ID format.");

async function getScheduleById(scheduleId: string, authInfo: AuthInfo) {
  try {
    const schedule = await prisma.schedule.findUnique({
      where: { id: scheduleId },
      include: {
        tutorStudent: {
          include: {
            Tutor: {
              select: {
                id: true,
                fullName: true,
                avatarUrl: true,
                email: true,
                username: true,
              },
            },
            Student: {
              select: {
                id: true,
                fullName: true,
                avatarUrl: true,
                email: true,
                username: true,
              },
            },
          },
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
    const isOwnerTutor =
      authInfo.role === "TUTOR" &&
      schedule.tutorStudent?.tutorId === authInfo.userId;
    const isOwnerStudent =
      authInfo.role === "STUDENT" &&
      schedule.tutorStudent?.studentId === authInfo.userId;

    if (!isAdmin && !isOwnerTutor && !isOwnerStudent) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Forbidden: You do not have permission to view this schedule.",
        },
        { status: 403 }
      );
    }

    return NextResponse.json(
      { success: true, data: schedule },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error(`Error fetching schedule by ID ${scheduleId}:`, error);
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "An error occurred while fetching schedules.",
      },
      { status: 500 }
    );
  }
}

async function getAllSchedulesForUser(authInfo: AuthInfo) {
  const { userId, role } = authInfo;
  let whereClause: Prisma.ScheduleWhereInput = {}; 

  switch (role) {
    case "ADMIN":
      whereClause = {};
      break;
    case "TUTOR":
      whereClause = { tutorStudent: { tutorId: userId } };
      break;
    case "STUDENT":
      whereClause = { tutorStudent: { studentId: userId } };
      break;
    default:
      return NextResponse.json({ success: true, data: [] }, { status: 200 });
  }

  try {
    const schedules = await prisma.schedule.findMany({
      where: whereClause,
      include: {
        tutorStudent: {
          include: {
            Tutor: {
              select: {
                id: true,
                fullName: true,
                avatarUrl: true,
                email: true,
                username: true,
              },
            },
            Student: {
              select: {
                id: true,
                fullName: true,
                avatarUrl: true,
                email: true,
                username: true,
              },
            },
          },
        },
      },
      orderBy: {
        startTime: "asc",
      },
    });
    return NextResponse.json(
      { success: true, data: schedules },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error(
      `Error fetching schedules for user ${userId} (role: ${role}):`,
      error
    );
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "An error occurred while fetching schedules.",
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  const authInfo = await verifyAndGetAuthInfo();
  if (!authInfo) {
    return NextResponse.json(
      { success: false, message: "Authentication required." },
      { status: 401 }
    );
  }

  const searchParams = request.nextUrl.searchParams;
  const scheduleIdParam = searchParams.get("id");

  if (scheduleIdParam) {
    const idValidation = uuidSchema.safeParse(scheduleIdParam);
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
    return await getScheduleById(idValidation.data, authInfo);
  }
    return await getAllSchedulesForUser(authInfo);
}