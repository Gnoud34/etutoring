import { type NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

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
    console.error("[API Tutors GET] JWT_SECRET missing.");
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
    return null;
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error(
        "[API Tutors GET] Token verification failed:",
        error.message
      );
    } else {
      console.error(
        "[API Tutors GET] Token verification failed with unknown error:",
        error
      );
    }
    return null;
  }
}

const tutorSelectFieldsWithStudents: Prisma.UserSelect = {
  id: true,
  fullName: true,
  gender: true,
  dateOfBirth: true,
  phoneNumber: true,
  email: true,
  address: true,
  createdAt: true,
  avatarUrl: true,
  role: true,
  students: {
    orderBy: {
      Student: { fullName: "asc" },
    },
    select: {
      Student: {
        select: {
          id: true,
          fullName: true,
          avatarUrl: true,
          email: true,
        },
      },
    },
  },
};

const uuidSchema = z.string().uuid("Invalid ID format.");

async function getTutorById(tutorId: string, authInfo: AuthInfo) {
  try {
    const tutor = await prisma.user.findUnique({
      where: {
        id: tutorId,
        role: "TUTOR",
      },
      select: tutorSelectFieldsWithStudents,
    });

    if (!tutor) {
      return NextResponse.json(
        { success: false, message: "Tutor not found." },
        { status: 404 }
      );
    }

    const isAdmin = authInfo.role === "ADMIN";
    const isSelf = authInfo.userId === tutorId;

    if (!isAdmin && !isSelf) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Forbidden: You do not have permission to view this tutor's details.",
        },
        { status: 403 }
      );
    }

    
    const formattedStudents = tutor.students
      .map((ts) => ts.Student)
      .filter((student) => student !== null);
    const { ...tutorData } = tutor;

    const formattedTutor = {
      ...tutorData,
      students: formattedStudents,
      dateOfBirth:
        tutorData.dateOfBirth instanceof Date
          ? tutorData.dateOfBirth.toISOString().split("T")[0]
          : null,
    };

    return NextResponse.json(
      { success: true, data: formattedTutor },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error(`Error fetching tutor by ID ${tutorId}:`, error);
    const message =
      error instanceof Error ? error.message : "An unknown error occurred.";
    return NextResponse.json(
      {
        success: false,
        message: `An error occurred while fetching the tutor: ${message}`,
      },
      { status: 500 }
    );
  }
}

async function getAllTutors(authInfo: AuthInfo) {
  if (authInfo.role !== "ADMIN") {
    return NextResponse.json(
      {
        success: false,
        message: "Forbidden: Admin privileges required to view the tutor list.",
      },
      { status: 403 }
    );
  }

  try {
    const tutors = await prisma.user.findMany({
      where: { role: "TUTOR" },
      select: tutorSelectFieldsWithStudents,
      orderBy: { fullName: "asc" },
    });

    const formattedTutors = tutors.map((tutor) => {
      const assignedStudents = tutor.students
        .map((ts) => ts.Student)
        .filter((student) => student !== null);
      const {...tutorData } = tutor;
      return {
        ...tutorData,
        students: assignedStudents,
        dateOfBirth:
          tutorData.dateOfBirth instanceof Date
            ? tutorData.dateOfBirth.toISOString().split("T")[0]
            : null,
      };
    });

    return NextResponse.json(
      { success: true, data: formattedTutors },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error(
      `Error fetching tutors list for admin user ${authInfo.userId}:`,
      error
    );
    const message =
      error instanceof Error ? error.message : "An unknown error occurred.";
    return NextResponse.json(
      {
        success: false,
        message: `An error occurred while fetching tutors: ${message}`,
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
  const tutorIdParam = searchParams.get("id");

  if (tutorIdParam) {
    const idValidation = uuidSchema.safeParse(tutorIdParam);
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
    return await getTutorById(idValidation.data, authInfo);
  } else {
    return await getAllTutors(authInfo);
  }
}
