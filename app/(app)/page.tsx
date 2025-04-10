export const dynamic = "force-dynamic";

import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Users, GraduationCap, CalendarClock, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import ScheduleComponent, { ScheduleData } from "@/components/client/Schedule";
import Link from "next/link";
import { Button } from "@/components/ui/button";

type UserRole = "ADMIN" | "TUTOR" | "STUDENT" | null;
interface UserData {
  id: string;
  fullName: string | null;
  email: string;
  role: UserRole;
  avatarUrl?: string | null;
  username?: string | null;
  gender?: string | null;
  dateOfBirth?: Date | string | null;
  phoneNumber?: string | null;
  address?: string | null;
  createdAt?: Date | string | null;
}
interface HomepageData {
  user: UserData | null;
  role: UserRole;
  tutorCount: number;
  studentCount: number;
  schedules: ScheduleData[];
  error?: string;
}

const getInitials = (name: string | null | undefined): string => {
  if (!name) return "?";
  const names = name.trim().split(" ");
  if (names.length === 1) return names[0][0]?.toUpperCase() || "?";
  return (
    (names[0][0]?.toUpperCase() || "") +
    (names[names.length - 1][0]?.toUpperCase() || "")
  );
};

const renderDetail = (
  value: string | Date | null | undefined,
  fallback = "N/A"
): React.ReactNode => {
  if (value === null || value === undefined || value === "") {
    return (
      <span className="italic text-sm text-muted-foreground">{fallback}</span>
    );
  }
  if (value instanceof Date) {
    try {
      return value.toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    } catch (error) {
      console.error("Error formatting date object:", value, error);
      return (
        <span className="italic text-sm text-muted-foreground">
          Invalid Date
        </span>
      );
    }
  }
  if (
    typeof value === "string" &&
    (value.includes("-") || value.includes("/"))
  ) {
    try {
      const dateObj = new Date(value);
      if (!isNaN(dateObj.getTime()) && value.match(/[a-zA-Z\-\/]/)) {
        return dateObj.toLocaleDateString("vi-VN", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        });
      }
    } catch (e) {
      /* Ignore */
    }
  }
  if (typeof value === "string" || typeof value === "number") return value;
  return (
    <span className="italic text-sm text-muted-foreground">{fallback}</span>
  );
};

async function getHomepageServerData(): Promise<HomepageData> {
  console.log("\n--- [Homepage Data Fetch START] ---");
  const cookieStore = cookies();
  const tokenCookie = cookieStore.get("session_token");

  let user: UserData | null = null;
  let role: UserRole = null;
  let errorMsg: string | undefined = undefined;
  let schedules: ScheduleData[] = [];
  let userId: string | null = null;
  let tutorCount = 0;
  let studentCount = 0;

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const apiUrl = `${appUrl}/api/auth/me`;

  if (tokenCookie?.value) {
    console.log(`DEBUG Homepage: Found session_token. Calling API: ${apiUrl}`);
    try {
      const response = await fetch(apiUrl, {
        method: "GET",
        headers: { Cookie: `${tokenCookie.name}=${tokenCookie.value}` },
        cache: "no-store",
      });

      if (response.ok) {
        const fetchedUser = await response.json();
        console.log(
          `DEBUG Homepage: API user fetch OK. Raw fetchedUser:`,
          fetchedUser
        );
        if (
          fetchedUser &&
          typeof fetchedUser === "object" &&
          fetchedUser.id &&
          fetchedUser.role
        ) {
          user = fetchedUser as UserData;
          const fetchedRole = user.role as UserRole;
          if (
            fetchedRole &&
            ["ADMIN", "TUTOR", "STUDENT"].includes(fetchedRole)
          ) {
            role = fetchedRole;
            userId = user.id;
            console.log(
              `DEBUG Homepage: Role identified as: ${role}, UserID: ${userId}`
            );
          } else {
            console.warn(
              `DEBUG Homepage: Invalid role '${user.role}' received.`
            );
            role = null;
          }
        } else {
          console.warn(`DEBUG Homepage: Invalid user data structure received.`);
          user = null;
          role = null;
        }
      } else {
        const status = response.status;
        console.warn(
          `DEBUG Homepage: User API call failed with status ${status}`
        );
        user = null;
        role = null;
        try {
          const errorData = await response.json();
          errorMsg = errorData.message || `API returned error ${status}`;
        } catch {
          errorMsg = `API returned error ${status}`;
        }
        console.log(`DEBUG Homepage: API error message: ${errorMsg}`);
      }
    } catch (error) {
      console.error("DEBUG Homepage: Error fetching user from API:", error);
      user = null;
      role = null;
      errorMsg = "Connection error to authentication server.";
    }
  } else {
    console.log("DEBUG Homepage: No session_token cookie found.");
    user = null;
    role = null;
  }

  if (userId) {
    console.log(
      `DEBUG Homepage: Fetching upcoming schedules for ${role} ID: ${userId}`
    );
    try {
      const now = new Date();
      let whereCondition: Prisma.ScheduleWhereInput = {
        startTime: { gte: now },
      };

      if (role === "TUTOR") {
        whereCondition.tutorStudent = { tutorId: userId };
        console.log("DEBUG Homepage: Applying TUTOR filter");
      } else if (role === "STUDENT") {
        whereCondition.tutorStudent = { studentId: userId };
        console.log("DEBUG Homepage: Applying STUDENT filter");
      } else if (role === "ADMIN") {
        console.log("DEBUG Homepage: Applying NO user filter (ADMIN view)");
      } else {
        console.log(
          "DEBUG Homepage: No valid role for schedule fetch, fetching none."
        );
        whereCondition = { id: "nonexistent" };
      }

      const fetchedSchedules = await prisma.schedule.findMany({
        where: whereCondition,
        include: {
          tutorStudent: {
            include: {
              Tutor: { select: { id: true, fullName: true, avatarUrl: true } },
              Student: {
                select: { id: true, fullName: true, avatarUrl: true },
              },
            },
          },
        },
        orderBy: { startTime: "asc" },
        take: 5,
      });

      console.log(
        `DEBUG Homepage: Raw fetched schedules (${fetchedSchedules.length}) for role ${role}:`,
        fetchedSchedules
      );

      schedules = fetchedSchedules.map((s) => ({
        id: s.id,
        startTime: s.startTime,
        endTime: s.endTime,
        attendance: s.attendance,
        createdAt: s.createdAt,
        note: s.note,
        meetingUrl: s.meetingUrl,
        tutorStudent: s.tutorStudent
          ? {
              id: s.tutorStudent.id,
              Tutor: s.tutorStudent.Tutor
                ? {
                    id: s.tutorStudent.Tutor.id,
                    fullName: s.tutorStudent.Tutor.fullName,
                    avatarUrl: s.tutorStudent.Tutor.avatarUrl,
                  }
                : null,
              Student: s.tutorStudent.Student
                ? {
                    id: s.tutorStudent.Student.id,
                    fullName: s.tutorStudent.Student.fullName,
                    avatarUrl: s.tutorStudent.Student.avatarUrl,
                  }
                : null,
            }
          : null,
      })) as unknown as ScheduleData[];
    } catch (scheduleError) {
      console.error("Homepage: Error fetching schedules:", scheduleError);
      const scheduleErrorMsg = "Could not load schedule data.";
      errorMsg = errorMsg
        ? `${errorMsg}. ${scheduleErrorMsg}`
        : scheduleErrorMsg;
    }
  } else {
    console.log(
      "DEBUG Homepage: Not fetching schedules (User not logged in or ID missing)"
    );
  }

  try {
    tutorCount = await prisma.user.count({ where: { role: "TUTOR" } });
    studentCount = await prisma.user.count({ where: { role: "STUDENT" } });
    console.log(
      `DEBUG Homepage: Counts - Tutors: ${tutorCount}, Students: ${studentCount}`
    );
  } catch (error) {
    console.error("DEBUG Homepage: Error fetching counts:", error);
    const countErrorMsg = "Error fetching statistics.";
    errorMsg = errorMsg ? `${errorMsg}. ${countErrorMsg}` : countErrorMsg;
  }

  console.log("--- [Homepage Data Fetch END] ---");
  return { user, role, tutorCount, studentCount, schedules, error: errorMsg };
}

export default async function HomePage() {
  const { user, role, tutorCount, studentCount, schedules, error } =
    await getHomepageServerData();

  console.log("DEBUG HomePage Component Render: Received role:", role);
  console.log("DEBUG HomePage Component Render: Received user:", user);
  console.log(
    "DEBUG HomePage Component Render: Received tutorCount:",
    tutorCount
  );
  console.log(
    "DEBUG HomePage Component Render: Received studentCount:",
    studentCount
  );
  console.log(
    "DEBUG HomePage Component Render: Received schedules:",
    schedules
  );
  console.log("DEBUG HomePage Component Render: Received error:", error);

  const displayName = user?.fullName || user?.email || null;
  const showTutorColumn = role !== "TUTOR";
  const showStudentColumn = role !== "STUDENT";

  if (error && !user) {
    return (
      <div className="container mx-auto p-4 pt-10 text-center">
        <Card className="max-w-md mx-auto border-destructive bg-destructive/10">
          <CardHeader className="items-center">
            <AlertCircle className="h-10 w-10 text-destructive mb-2" />
            <CardTitle className="text-destructive">
              {" "}
              Error Loading Data{" "}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-destructive/90">{error}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 lg:p-6 space-y-6">
      {error && user && (
        <div className="p-4 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded-md flex items-center gap-2">
          <AlertCircle className="h-5 w-5" />
          <p>
            <span className="font-semibold">Warning:</span> Could not load all
            data. {error}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 shadow-sm">
          <CardHeader className="flex flex-row items-center space-x-4 pb-4">
            {" "}
            <Avatar className="h-16 w-16 border">
              {" "}
              <AvatarImage
                src={user?.avatarUrl ?? undefined}
                alt={displayName || "User Avatar"}
              />{" "}
              <AvatarFallback>{getInitials(displayName)}</AvatarFallback>{" "}
            </Avatar>{" "}
            <div className="space-y-1 flex-grow">
              {" "}
              <CardTitle className="text-xl">
                {displayName || "Guest"}
              </CardTitle>{" "}
              {user && <CardDescription>{user.email}</CardDescription>}{" "}
              {role && (
                <Badge
                  variant={
                    role === "ADMIN"
                      ? "destructive"
                      : role === "TUTOR"
                      ? "success"
                      : "default"
                  }
                  className="mt-1"
                >
                  {" "}
                  {role}{" "}
                </Badge>
              )}{" "}
            </div>{" "}
          </CardHeader>
          <CardContent className="pt-4 text-sm border-t">
            {" "}
            {!user ? (
              <div className="text-muted-foreground p-6 text-center space-y-2 min-h-[100px] flex flex-col justify-center items-center">
                {" "}
                <Users className="h-10 w-10" />{" "}
                <p>Log in to view detailed information.</p>{" "}
              </div>
            ) : (
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
                {" "}
                <div>
                  {" "}
                  <dt className="text-muted-foreground">Username</dt>{" "}
                  <dd className="font-medium">{renderDetail(user.username)}</dd>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <dt className="text-muted-foreground">Gender</dt>{" "}
                  <dd className="font-medium">{renderDetail(user.gender)}</dd>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <dt className="text-muted-foreground">Date of Birth</dt>{" "}
                  <dd className="font-medium">
                    {renderDetail(user.dateOfBirth)}
                  </dd>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <dt className="text-muted-foreground">Phone</dt>{" "}
                  <dd className="font-medium">
                    {renderDetail(user.phoneNumber)}
                  </dd>{" "}
                </div>{" "}
                <div className="sm:col-span-2">
                  {" "}
                  <dt className="text-muted-foreground">Address</dt>{" "}
                  <dd className="font-medium">{renderDetail(user.address)}</dd>{" "}
                </div>{" "}
              </dl>
            )}{" "}
          </CardContent>
        </Card>

        <Card className="lg:col-span-1 shadow-sm">
          <CardHeader>
            {" "}
            <CardTitle>Statistics</CardTitle>{" "}
            <CardDescription>Overview</CardDescription>{" "}
          </CardHeader>
          <CardContent>
            {" "}
            <div className="flex flex-col space-y-4">
              {" "}
              <div className="flex items-center space-x-4 rounded-lg border p-4 transition-shadow hover:shadow-md">
                {" "}
                <div className="bg-blue-100 dark:bg-blue-900/50 p-3 rounded-full text-blue-600 dark:text-blue-400">
                  {" "}
                  <Users className="h-6 w-6" />{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="text-sm font-medium text-muted-foreground">
                    {" "}
                    Total Tutors{" "}
                  </p>{" "}
                  <p className="text-2xl font-bold">{tutorCount}</p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="flex items-center space-x-4 rounded-lg border p-4 transition-shadow hover:shadow-md">
                {" "}
                <div className="bg-green-100 dark:bg-green-900/50 p-3 rounded-full text-green-600 dark:text-green-400">
                  {" "}
                  <GraduationCap className="h-6 w-6" />{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="text-sm font-medium text-muted-foreground">
                    {" "}
                    Total Students{" "}
                  </p>{" "}
                  <p className="text-2xl font-bold">{studentCount}</p>{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3 shadow-sm">
          <CardHeader>
            <div className="flex justify-between items-center flex-wrap gap-2">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <CalendarClock className="h-5 w-5 text-primary" />
                  {role === "ADMIN" ? "Schedules" : "Schedule"}
                </CardTitle>
              </div>
              {role && schedules?.length > 0 && (
                <Button variant="outline" size="sm" asChild>
                  <Link href="/schedules">View All Schedules</Link>
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {(() => {
              if (role) {
                if (schedules && schedules.length > 0) {
                  console.log(
                    "DEBUG HomePage Component: Rendering ScheduleComponent"
                  );
                  return (
                    <ScheduleComponent
                      schedules={schedules}
                      showTutorColumn={showTutorColumn}
                      showStudentColumn={showStudentColumn}
                    />
                  );
                } else {
                  console.log(
                    "DEBUG HomePage Component: No schedules to display for role:",
                    role
                  );
                  return (
                    <p className="p-6 text-center text-muted-foreground italic">
                      {role === "ADMIN"
                        ? "No upcoming schedules found in the system."
                        : "You have no upcoming schedules."}
                    </p>
                  );
                }
              } else {
                console.log(
                  "DEBUG HomePage Component: User not logged in, showing login prompt for schedules."
                );
                return (
                  <div className="p-6 text-center text-muted-foreground italic">
                    Log in to view schedules.
                  </div>
                );
              }
            })()}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
