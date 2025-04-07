import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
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
  error?: string;
}

const getInitials = (name: string | null | undefined): string => {
  if (!name) return "?";
  const names = name.split(" ");
  if (names.length === 1) return names[0][0]?.toUpperCase() || "?";
  return (
    (names[0][0]?.toUpperCase() || "") +
    (names[names.length - 1][0]?.toUpperCase() || "")
  );
};

const renderDetail = (
  value: string | Date | null | undefined,
  fallback = "-"
): React.ReactNode => {
  if (!value) {
    return <span className="italic text-muted-foreground">{fallback}</span>;
  }

  try {
    const dateObj = new Date(value);
    if (!isNaN(dateObj.getTime())) {
      const year = dateObj.getFullYear();
      const month = (dateObj.getMonth() + 1).toString().padStart(2, "0");
      const day = dateObj.getDate().toString().padStart(2, "0");
      return `${day}/${month}/${year}`;
    } else {
      if (typeof value === "string") {
        console.warn(`Could not parse date string: ${value}`);
        return value;
      }
    }
  } catch (error) {
    console.error("Error processing/formatting date value:", value, error);
    if (typeof value === "string") {
      return value;
    }
  }
  return <span className="italic text-muted-foreground">{fallback}</span>;
};

async function getHomepageServerData(): Promise<HomepageData> {
  console.log("\n--- [Homepage Data Fetch via API] ---");
  const cookieStore = cookies();
  const tokenCookie = cookieStore.get("session_token");

  let user: UserData | null = null;
  let role: UserRole = null;
  let errorMsg: string | undefined = undefined;

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const apiUrl = `${appUrl}/api/auth/me`;

  if (tokenCookie?.value) {
    console.log(
      `DEBUG Homepage: Found session_token cookie. Calling API: ${apiUrl}`
    );
    try {
      const response = await fetch(apiUrl, {
        method: "GET",
        headers: {
          Cookie: `${tokenCookie.name}=${tokenCookie.value}`,
        },
        cache: "no-store",
      });

      if (response.ok) {
        const fetchedUser: UserData = await response.json();
        console.log(
          `DEBUG Homepage: API call successful. User: ${fetchedUser.email}`
        );
        user = fetchedUser;
        const fetchedRole = user.role as UserRole;
        if (
          fetchedRole &&
          ["ADMIN", "TUTOR", "STUDENT"].includes(fetchedRole)
        ) {
          role = fetchedRole;
        } else {
          console.warn(
            `DEBUG Homepage: Invalid role '${user.role}' received from API.`
          );
          role = null;
        }
      } else {
        console.warn(
          `DEBUG Homepage: API call failed with status ${response.status}`
        );
        user = null;
        role = null;
        try {
          const errorData = await response.json();
          errorMsg =
            errorData.message || `API returned error ${response.status}`;
          console.log(`DEBUG Homepage: API error message: ${errorMsg}`);
        } catch {
          errorMsg = `API returned error ${response.status}`;
        }
      }
    } catch (error) {
      console.error("DEBUG Homepage: Error fetching from API:", error);
      user = null;
      role = null;
      errorMsg = "Connection error to authentication server.";
    }
  } else {
    console.log("DEBUG Homepage: No session_token cookie found.");
    user = null;
    role = null;
  }

  let tutorCount = 0;
  let studentCount = 0;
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

  console.log("--- [Homepage API Data Fetch END] ---");
  return { user, role, tutorCount, studentCount, error: errorMsg };
}

export default async function HomePage() {
  const { user, role, tutorCount, studentCount, error } =
    await getHomepageServerData();

  const displayName = user?.fullName || user?.email || null;

  if (error && !user) {
    return (
      <div className="container mx-auto p-4 pt-10 text-center text-red-600">
        <AlertCircle className="h-10 w-10 mb-2 mx-auto" />
        <p className="font-medium">Could not load homepage data</p>
        <p className="text-sm">{error}</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 lg:p-6 space-y-6">
      <h1 className="text-2xl lg:text-3xl font-semibold">
        {displayName
          ? `Welcome back, ${displayName}!`
          : "Welcome to the System"}
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 shadow-sm">
          <CardHeader className="flex flex-row items-center space-x-4 pb-4">
            <Avatar className="h-16 w-16 border">
              <AvatarImage
                src={user?.avatarUrl ?? undefined}
                alt={displayName || "User Avatar"}
              />
              <AvatarFallback>{getInitials(displayName)}</AvatarFallback>
            </Avatar>
            <div className="space-y-1 flex-grow">
              <CardTitle className="text-xl">
                {displayName || "Guest"}
              </CardTitle>
              {user && <CardDescription>{user.email}</CardDescription>}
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
                  {role}
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="pt-4 text-sm border-t">
            {!user ? (
              <div className="text-muted-foreground p-6 text-center space-y-2 min-h-[100px] flex flex-col justify-center items-center">
                <Users className="h-10 w-10" />
                <p>Detailed information will be displayed when you log in.</p>
              </div>
            ) : (
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
                <div>
                  <dt className="text-muted-foreground">Username</dt>
                  <dd className="font-medium">{renderDetail(user.username)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Gender</dt>
                  <dd className="font-medium">{renderDetail(user.gender)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Date of Birth</dt>
                  <dd className="font-medium">
                    {renderDetail(user.dateOfBirth)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Phone</dt>
                  <dd className="font-medium">
                    {renderDetail(user.phoneNumber)}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-muted-foreground">Address</dt>
                  <dd className="font-medium">{renderDetail(user.address)}</dd>
                </div>
              </dl>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-1 shadow-sm">
          <CardHeader>
            <CardTitle>Statistics</CardTitle>
            <CardDescription>Overview</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col space-y-4">
              <div className="flex items-center space-x-4 rounded-lg border p-4 transition-shadow hover:shadow-md">
                <div className="bg-blue-100 dark:bg-blue-900/50 p-3 rounded-full text-blue-600 dark:text-blue-400">
                  <Users className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Total Tutors
                  </p>
                  <p className="text-2xl font-bold">{tutorCount}</p>
                </div>
              </div>
              <div className="flex items-center space-x-4 rounded-lg border p-4 transition-shadow hover:shadow-md">
                <div className="bg-green-100 dark:bg-green-900/50 p-3 rounded-full text-green-600 dark:text-green-400">
                  <GraduationCap className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Total Students
                  </p>
                  <p className="text-2xl font-bold">{studentCount}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarClock className="h-5 w-5 text-primary" /> Schedule
            </CardTitle>
            <CardDescription>
              {user
                ? "Your schedule will be displayed here."
                : "Log in to view your schedule."}
            </CardDescription>
          </CardHeader>
          <CardContent className="min-h-[300px] flex items-center justify-center text-center bg-muted/30 rounded-b-lg">
            <p className="text-muted-foreground italic">
              Schedule content will be added later.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
