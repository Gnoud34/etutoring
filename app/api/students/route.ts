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
    console.error("[API Students GET] JWT_SECRET missing.");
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
  } catch (error) {
    console.error("[API Students GET] Token verification failed:", error);
    return null;
  }
}

const studentBaseSelectFields: Prisma.UserSelect = {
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
};

const studentWithTutorsSelectFields: Prisma.UserSelect = {
  ...studentBaseSelectFields,
  tutors: {
    select: {
      Tutor: {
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

async function getStudentById(studentId: string, authInfo: AuthInfo) {
  try {
    const student = await prisma.user.findUnique({
      where: {
        id: studentId,
        role: "STUDENT",
      },
      select: studentWithTutorsSelectFields,
    });

    if (!student) {
      return NextResponse.json(
        { success: false, message: "Student not found." },
        { status: 404 }
      );
    }

    const isAdmin = authInfo.role === "ADMIN";
    const isSelf = authInfo.userId === studentId;
    const isAssignedTutor =
      authInfo.role === "TUTOR" &&
      student.tutors.some((ts) => ts.tutorId === authInfo.userId);

    if (!isAdmin && !isSelf && !isAssignedTutor) {
      return NextResponse.json(
        { success: false, message: "Student not found." },
        { status: 404 }
      );
    }

    const formattedTutors = student.tutors
      .map((ts) => ts.Tutor)
      .filter((tutor) => tutor !== null);
    const { ...studentData } = student;

    const formattedStudent = {
      ...studentData,
      tutors: formattedTutors,
      dateOfBirth:
        studentData.dateOfBirth instanceof Date
          ? studentData.dateOfBirth.toISOString().split("T")[0]
          : null,
    };

    return NextResponse.json(
      { success: true, data: formattedStudent },
      { status: 200 }
    );
  } catch (error: any) {
    console.error(`Error fetching student by ID ${studentId}:`, error);
    return NextResponse.json(
      {
        success: false,
        message:
          error.message || "An error occurred while fetching the student.",
      },
      { status: 500 }
    );
  }
}

async function getAllowedStudentsList(authInfo: AuthInfo) {
  const { userId, role } = authInfo;
  let whereClause: Prisma.UserWhereInput;

  switch (role) {
    case "ADMIN":
      whereClause = { role: "STUDENT" };
      break;
    case "TUTOR":
      whereClause = {
        role: "STUDENT",
        tutors: { some: { tutorId: userId } },
      };
      break;
    case "STUDENT":
      return NextResponse.json(
        {
          success: false,
          message: "Forbidden: Students cannot access this list.",
        },
        { status: 403 }
      );
    default:
      console.warn(
        `User ${userId} with unknown role ${role} attempting to fetch students.`
      );
      return NextResponse.json(
        { success: false, message: "Forbidden: Invalid role." },
        { status: 403 }
      );
  }

  try {
    const students = await prisma.user.findMany({
      where: whereClause,
      select: studentWithTutorsSelectFields, // Use select that includes tutors
      orderBy: { fullName: "asc" },
    });

    // Format data for consistency: extract tutors and format date
    const formattedStudents = students.map((student) => {
      const formattedTutors = student.tutors
        .map((ts) => ts.tutorId)
        .filter((tutor) => tutor !== null);
      const { ...studentData } = student;
      return {
        ...studentData,
        tutors: formattedTutors,
        dateOfBirth:
          studentData.dateOfBirth instanceof Date
            ? studentData.dateOfBirth.toISOString().split("T")[0]
            : null,
      };
    });

    return NextResponse.json(
      { success: true, data: formattedStudents },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error(
      `Error fetching students list for user ${userId} (role: ${role}):`,
      error
    );
    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "An error occurred while fetching students.",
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
  const studentIdParam = searchParams.get("id");

  if (studentIdParam) {
    const idValidation = uuidSchema.safeParse(studentIdParam);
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
    return await getStudentById(idValidation.data, authInfo);
  } else {
    return await getAllowedStudentsList(authInfo);
  }
}
