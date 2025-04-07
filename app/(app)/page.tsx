// import { cookies } from "next/headers";
// import { prisma } from "@/lib/prisma";
// import jwt from "jsonwebtoken";
// import {
//   Card,
//   CardContent,
//   CardHeader,
//   CardTitle,
//   CardDescription,
// } from "@/components/ui/card";
// import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
// import { Users, GraduationCap, CalendarClock, AlertCircle } from "lucide-react";
// import { Badge } from "@/components/ui/badge";

// // --- Types/Interfaces---
// type UserRole = "ADMIN" | "TUTOR" | "STUDENT" | null;
// interface UserData {
//   id: string;
//   fullName: string | null;
//   email: string;
//   role: UserRole;
//   avatarUrl?: string | null;
//   username?: string | null;
//   gender?: string | null;
//   dateOfBirth?: string | null;
//   phoneNumber?: string | null;
//   address?: string | null;
// }
// interface HomepageData {
//   user: UserData | null;
//   role: UserRole;
//   tutorCount: number;
//   studentCount: number;
//   error?: string;
// }
// interface JwtPayload {
//   userId: string;
//   iat: number;
//   exp: number;
// }

// // --- Hàm Helper ---
// const getInitials = (name: string | null | undefined): string => {
//   if (!name) return "?";
//   const names = name.split(" ");
//   if (names.length === 1) return names[0][0]?.toUpperCase() || "?";
//   return (
//     (names[0][0]?.toUpperCase() || "") +
//     (names[names.length - 1][0]?.toUpperCase() || "")
//   );
// };
// const renderDetail = (
//   value: string | null | undefined,
//   fallback = "-"
// ): React.ReactNode => {
//   return value ? (
//     value
//   ) : (
//     <span className="italic text-muted-foreground">{fallback}</span>
//   );
// };

// // --- Hàm lấy dữ liệu phía Server ---
// async function getHomepageServerData(): Promise<HomepageData> {
//   console.log("\n--- [Homepage Data Fetch] ---");
//   const tokenCookie = (await cookies()).get("session_token");
//   const JWT_SECRET = process.env.JWT_SECRET;
//   let user: UserData | null = null;
//   let role: UserRole = null;
//   let tutorCount = 0;
//   let studentCount = 0;
//   let errorMsg: string | undefined = undefined;
//   console.log(
//     "DEBUG Homepage: Reading JWT_SECRET:",
//     JWT_SECRET ? `Present (length ${JWT_SECRET.length})` : "MISSING!"
//   );
//   if (tokenCookie?.value && JWT_SECRET) {
//     const tokenValue = tokenCookie.value;
//     console.log(
//       `DEBUG Homepage: Found session_token cookie: ${tokenValue.substring(
//         0,
//         15
//       )}...`
//     );
//     try {
//       console.log("DEBUG Homepage: Verifying JWT...");
//       const payload = jwt.verify(tokenValue, JWT_SECRET) as JwtPayload;
//       const userId = payload.userId;
//       console.log(`DEBUG Homepage: JWT verified. User ID: ${userId}`);
//       console.log(
//         `DEBUG Homepage: Checking DB session for token: ${tokenValue.substring(
//           0,
//           15
//         )}...`
//       );
//       const dbSession = await prisma.session.findFirst({
//         where: {
//           userId: userId,
//           sessionToken: tokenValue,
//           expiresAt: { gt: new Date() },
//         },
//       });
//       if (dbSession) {
//         console.log(
//           `DEBUG Homepage: DB session valid. Session ID: ${dbSession.id}`
//         );
//         console.log(`DEBUG Homepage: Fetching user details for ID: ${userId}`);
//         const userDataFromDb = await prisma.user.findUnique({
//           where: { id: userId },
//           select: {
//             id: true,
//             fullName: true,
//             email: true,
//             role: true,
//             avatarUrl: true,
//             username: true,
//             gender: true,
//             dateOfBirth: true,
//             phoneNumber: true,
//             address: true,
//           },
//         });
//         if (userDataFromDb) {
//           console.log(
//             `DEBUG Homepage: User details found for ${userDataFromDb.email}`
//           );
//           const fetchedRole = userDataFromDb.role as UserRole;
//           if (
//             fetchedRole &&
//             ["ADMIN", "TUTOR", "STUDENT"].includes(fetchedRole)
//           ) {
//             role = fetchedRole;
//           } else {
//             role = null;
//           }
//           const dobFormatted =
//             userDataFromDb.dateOfBirth?.toISOString().split("T")[0] ?? null;
//           user = {
//             id: userDataFromDb.id,
//             fullName: userDataFromDb.fullName,
//             email: userDataFromDb.email,
//             role: role,
//             avatarUrl: userDataFromDb.avatarUrl,
//             username: userDataFromDb.username,
//             gender: userDataFromDb.gender,
//             dateOfBirth: dobFormatted,
//             phoneNumber: userDataFromDb.phoneNumber,
//             address: userDataFromDb.address,
//           };
//           console.log(
//             "DEBUG Homepage: Constructed user object:",
//             user ? "Yes" : "No"
//           );
//         } else {
//           console.error(
//             `DEBUG Homepage: ERROR - User ID ${userId} from valid session NOT FOUND in User table.`
//           );
//           errorMsg = "Tài khoản không tồn tại trong hệ thống.";
//           user = null;
//           role = null;
//         }
//       } else {
//         console.warn(
//           `DEBUG Homepage: DB session not found or expired for token: ${tokenValue.substring(
//             0,
//             15
//           )}...`
//         );
//         user = null;
//         role = null;
//       }
//     } catch (error) {
//       console.error(
//         "DEBUG Homepage: Error during JWT verify or DB query:",
//         error
//       );
//       if (error instanceof jwt.TokenExpiredError) {
//         errorMsg = "Phiên đăng nhập đã hết hạn.";
//       } else if (error instanceof jwt.JsonWebTokenError) {
//         errorMsg = "Token không hợp lệ.";
//       } else {
//         errorMsg = "Lỗi xác thực hoặc lấy dữ liệu.";
//       }
//       user = null;
//       role = null;
//     }
//   } else {
//     if (!tokenCookie?.value)
//       console.log("DEBUG Homepage: No session_token cookie found.");
//     if (!JWT_SECRET) console.error("DEBUG Homepage: JWT_SECRET is missing!");
//   }
//   try {
//     tutorCount = await prisma.user.count({ where: { role: "TUTOR" } });
//     studentCount = await prisma.user.count({ where: { role: "STUDENT" } });
//     console.log(
//       `DEBUG Homepage: Counts - Tutors: ${tutorCount}, Students: ${studentCount}`
//     );
//   } catch (error) {
//     console.error("DEBUG Homepage: Error fetching counts:", error);
//     if (!errorMsg) errorMsg = "Lỗi khi lấy dữ liệu thống kê.";
//   }
//   console.log("--- [Homepage Data Fetch END] ---");
//   return { user, role, tutorCount, studentCount, error: errorMsg };
// }

// // --- Component Trang Chủ (Server Component) ---
// export default async function HomePage() {
//   const { user, role, tutorCount, studentCount, error } =
//     await getHomepageServerData();
//   const displayName = user?.fullName || user?.email || null;

//   if (error && !user) {
//     return (
//       <div className="container mx-auto p-4 pt-10 text-center text-red-600">
//         {" "}
//         <AlertCircle className="h-10 w-10 mb-2 mx-auto" />{" "}
//         <p className="font-medium">Không thể tải dữ liệu trang chủ</p>{" "}
//         <p className="text-sm">{error}</p>{" "}
//       </div>
//     );
//   }

//   return (
//     <div className="container mx-auto p-4 lg:p-6 space-y-6">
//       <h1 className="text-2xl lg:text-3xl font-semibold">
//         {displayName
//           ? `Chào mừng trở lại, ${displayName}!`
//           : "Chào mừng bạn đến với Hệ thống"}
//       </h1>

//       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//         {/* --- Card 1: Thông tin người dùng (Cập nhật CardContent) --- */}
//         <Card className="lg:col-span-2 shadow-sm">
//           <CardHeader className="flex flex-row items-center space-x-4 pb-4">
//             <Avatar className="h-16 w-16 border">
//               <AvatarImage
//                 src={user?.avatarUrl ?? undefined}
//                 alt={displayName || "User Avatar"}
//               />
//               <AvatarFallback>{getInitials(displayName)}</AvatarFallback>
//             </Avatar>
//             <div className="space-y-1 flex-grow">
//               <CardTitle className="text-xl">
//                 {displayName || "Khách"}
//               </CardTitle>
//               {user && <CardDescription>{user.email}</CardDescription>}
//               {user?.role && (
//                 <Badge
//                   variant={
//                     role === "ADMIN"
//                       ? "destructive"
//                       : role === "TUTOR"
//                       ? "success"
//                       : "default"
//                   }
//                   className="mt-1"
//                 >
//                   {role}
//                 </Badge>
//               )}
//             </div>
//             {/* {user && <Button variant="outline" size="sm">Edit Profile</Button>} */}
//           </CardHeader>
//           {/* --- SỬA PHẦN CardContent Ở ĐÂY --- */}
//           <CardContent className="pt-4 text-sm border-t">
//             {!user ? (
//               <div className="text-muted-foreground p-6 text-center space-y-2 min-h-[100px] flex flex-col justify-center items-center">
//                 <Users className="h-10 w-10" />
//                 <p>Thông tin chi tiết sẽ hiển thị khi bạn đăng nhập.</p>
//               </div>
//             ) : (
//               // Sử dụng grid 2 cột cho thông tin chi tiết
//               <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
//                 <div>
//                   <dt className="text-muted-foreground">Username</dt>
//                   <dd className="font-medium">{renderDetail(user.username)}</dd>
//                 </div>
//                 <div>
//                   <dt className="text-muted-foreground">Giới tính</dt>
//                   <dd className="font-medium">{renderDetail(user.gender)}</dd>
//                 </div>
//                 <div>
//                   <dt className="text-muted-foreground">Ngày sinh</dt>
//                   <dd className="font-medium">
//                     {renderDetail(user.dateOfBirth)}
//                   </dd>
//                 </div>
//                 <div>
//                   <dt className="text-muted-foreground">Điện thoại</dt>
//                   <dd className="font-medium">
//                     {renderDetail(user.phoneNumber)}
//                   </dd>
//                 </div>
//                 <div className="sm:col-span-2">
//                   {" "}
//                   {/* Địa chỉ chiếm 2 cột */}
//                   <dt className="text-muted-foreground">Địa chỉ</dt>
//                   <dd className="font-medium">{renderDetail(user.address)}</dd>
//                 </div>
//               </dl>
//             )}
//           </CardContent>
//         </Card>

//         {/* --- Card 2: Thống kê--- */}
//         <Card className="lg:col-span-1 shadow-sm">
//           <CardHeader>
//             {" "}
//             <CardTitle>Thống kê</CardTitle>{" "}
//             <CardDescription>Tổng quan</CardDescription>{" "}
//           </CardHeader>
//           <CardContent>
//             {" "}
//             <div className="flex flex-col space-y-4">
//               {" "}
//               <div className="flex items-center space-x-4 rounded-lg border p-4 transition-shadow hover:shadow-md">
//                 {" "}
//                 <div className="bg-blue-100 dark:bg-blue-900/50 p-3 rounded-full text-blue-600 dark:text-blue-400">
//                   {" "}
//                   <Users className="h-6 w-6" />{" "}
//                 </div>{" "}
//                 <div>
//                   {" "}
//                   <p className="text-sm font-medium text-muted-foreground">
//                     Tổng Gia sư
//                   </p>{" "}
//                   <p className="text-2xl font-bold">{tutorCount}</p>{" "}
//                 </div>{" "}
//               </div>{" "}
//               <div className="flex items-center space-x-4 rounded-lg border p-4 transition-shadow hover:shadow-md">
//                 {" "}
//                 <div className="bg-green-100 dark:bg-green-900/50 p-3 rounded-full text-green-600 dark:text-green-400">
//                   {" "}
//                   <GraduationCap className="h-6 w-6" />{" "}
//                 </div>{" "}
//                 <div>
//                   {" "}
//                   <p className="text-sm font-medium text-muted-foreground">
//                     Tổng Sinh viên
//                   </p>{" "}
//                   <p className="text-2xl font-bold">{studentCount}</p>{" "}
//                 </div>{" "}
//               </div>{" "}
//             </div>{" "}
//           </CardContent>
//         </Card>

//         <Card className="lg:col-span-3 shadow-sm">
//           <CardHeader>
//             {" "}
//             <CardTitle className="flex items-center gap-2">
//               {" "}
//               <CalendarClock className="h-5 w-5 text-primary" /> Thời khóa biểu{" "}
//             </CardTitle>{" "}
//             <CardDescription>
//               {" "}
//               {user
//                 ? "Lịch trình của bạn sẽ hiển thị ở đây."
//                 : "Đăng nhập để xem thời khóa biểu."}{" "}
//             </CardDescription>{" "}
//           </CardHeader>
//           <CardContent className="min-h-[300px] flex items-center justify-center text-center bg-muted/30 rounded-b-lg">
//             <p className="text-muted-foreground italic">
//               Nội dung thời khóa biểu sẽ được bổ sung sau.
//             </p>
//           </CardContent>
//         </Card>
//       </div>
//     </div>
//   );
// }

// File: /app/(app)/page.tsx
// Includes console.log for debugging schedule display issues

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
// Đảm bảo đường dẫn import này đúng với vị trí file ScheduleComponent của bạn
import ScheduleComponent, { ScheduleData } from "@/components/client/Schedule";
import Link from "next/link";
import { Button } from "@/components/ui/button"; // Import Button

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
  schedules: ScheduleData[]; // Changed type to match ScheduleComponent
  error?: string;
}

// --- Helper Functions ---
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
      return value.toLocaleDateString("en-GB", {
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
      // Check if parsing resulted in a valid date AND the original string wasn't just numbers/gibberish
      if (!isNaN(dateObj.getTime()) && value.match(/[a-zA-Z\-\/]/)) {
        return dateObj.toLocaleDateString("en-GB", {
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

// --- Data Fetching Function with Logging ---
async function getHomepageServerData(): Promise<HomepageData> {
  console.log("\n--- [Homepage Data Fetch START] ---");
  const cookieStore = cookies();
  const tokenCookie = cookieStore.get("session_token");

  let user: UserData | null = null;
  let role: UserRole = null;
  let errorMsg: string | undefined = undefined;
  let schedules: ScheduleData[] = [];
  let userId: string | null = null;

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const apiUrl = `${appUrl}/api/auth/me`;

  // 1. Fetch User Data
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
        ); // LOG 1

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
            ); // LOG 2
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
        console.log(`DEBUG Homepage: API error message: ${errorMsg}`); // LOG 3 (Error)
      }
    } catch (error) {
      console.error("DEBUG Homepage: Error fetching user from API:", error); // LOG 4 (Error)
      user = null;
      role = null;
      errorMsg = "Connection error to authentication server.";
    }
  } else {
    console.log("DEBUG Homepage: No session_token cookie found."); // LOG 5
    user = null;
    role = null;
  }

  // 2. Fetch Schedules
  if (userId && (role === "TUTOR" || role === "STUDENT")) {
    console.log(
      `DEBUG Homepage: Fetching upcoming schedules for ${role} ID: ${userId}`
    ); // LOG 6
    try {
      const now = new Date();
      console.log(
        `DEBUG Homepage: Current time for query: ${now.toISOString()}`
      ); // LOG 7

      let whereCondition: Prisma.ScheduleWhereInput = {
        startTime: { gte: now },
      };

      if (role === "TUTOR") {
        whereCondition.tutorStudent = { tutorId: userId };
      } else {
        // role === 'STUDENT'
        whereCondition.tutorStudent = { studentId: userId };
      }
      console.log(
        "DEBUG Homepage: Prisma where condition for schedules:",
        JSON.stringify(whereCondition)
      ); // LOG 8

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
        `DEBUG Homepage: Raw fetched schedules from Prisma (${fetchedSchedules.length}):`,
        fetchedSchedules
      ); // LOG 9

      // Map to ensure compatibility with ScheduleData (especially Dates)
      schedules = fetchedSchedules.map((s) => ({
        id: s.id,
        startTime: s.startTime, // Pass Date objects directly
        endTime: s.endTime,
        attendance: s.attendance,
        createdAt: s.createdAt,
        note: s.note,
        meetingUrl: s.meetingUrl,
        tutorStudent: s.tutorStudent
          ? {
              // Handle potential null tutorStudent
              id: s.tutorStudent.id,
              Tutor: s.tutorStudent.Tutor
                ? {
                    // Handle potential null Tutor
                    id: s.tutorStudent.Tutor.id,
                    fullName: s.tutorStudent.Tutor.fullName,
                    avatarUrl: s.tutorStudent.Tutor.avatarUrl,
                  }
                : null,
              Student: s.tutorStudent.Student
                ? {
                    // Handle potential null Student
                    id: s.tutorStudent.Student.id,
                    fullName: s.tutorStudent.Student.fullName,
                    avatarUrl: s.tutorStudent.Student.avatarUrl,
                  }
                : null,
            }
          : null,
      }));

      console.log(
        `DEBUG Homepage: Mapped schedules array for component (${schedules.length}):`,
        schedules
      ); // LOG 10
    } catch (scheduleError) {
      console.error("DEBUG Homepage: Error fetching schedules:", scheduleError); // LOG 11 (Error)
      const scheduleErrorMsg = "Could not load schedule data.";
      errorMsg = errorMsg
        ? `${errorMsg}. ${scheduleErrorMsg}`
        : scheduleErrorMsg;
    }
  } else {
    console.log(
      `DEBUG Homepage: Not fetching schedules (UserID: ${userId}, Role: ${role})`
    ); // LOG 12
  }

  // 3. Fetch Counts
  let tutorCount = 0;
  let studentCount = 0;
  try {
    tutorCount = await prisma.user.count({ where: { role: "TUTOR" } });
    studentCount = await prisma.user.count({ where: { role: "STUDENT" } });
    console.log(
      `DEBUG Homepage: Counts - Tutors: ${tutorCount}, Students: ${studentCount}`
    ); // LOG 13
  } catch (error) {
    console.error("DEBUG Homepage: Error fetching counts:", error); // LOG 14 (Error)
    const countErrorMsg = "Error fetching statistics.";
    errorMsg = errorMsg ? `${errorMsg}. ${countErrorMsg}` : countErrorMsg;
  }

  console.log("--- [Homepage Data Fetch END] ---");
  return { user, role, tutorCount, studentCount, schedules, error: errorMsg };
}

// --- HomePage Component ---
export default async function HomePage() {
  const { user, role, tutorCount, studentCount, schedules, error } =
    await getHomepageServerData();

  // *** LOGGING PROPS RECEIVED BY COMPONENT ***
  console.log("DEBUG HomePage Component Render: Received role:", role); // LOG 15
  console.log(
    "DEBUG HomePage Component Render: Received schedules:",
    schedules
  ); // LOG 16
  console.log("DEBUG HomePage Component Render: Received error:", error); // LOG 17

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
              Error Loading Data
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
      <h1 className="text-2xl lg:text-3xl font-semibold">
        {displayName
          ? `Welcome back, ${displayName}!`
          : "Welcome to the System"}
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* User Info Card */}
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

        {/* Statistics Card */}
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

        {/* Updated Schedule Card */}
        <Card className="lg:col-span-3 shadow-sm">
          <CardHeader>
            <div className="flex justify-between items-center flex-wrap gap-2">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <CalendarClock className="h-5 w-5 text-primary" />
                  {role === "ADMIN" ? "System Overview" : "Upcoming Schedule"}
                </CardTitle>
                <CardDescription>
                  {role === "ADMIN"
                    ? "Admin-specific overview or recent activity."
                    : role === "TUTOR" || role === "STUDENT"
                    ? "Your next few scheduled sessions."
                    : "Log in to view your schedule."}
                </CardDescription>
              </div>
              {(role === "TUTOR" || role === "STUDENT") &&
                schedules?.length > 0 && ( // Check if schedules exists and has items
                  <Button variant="outline" size="sm" asChild>
                    <Link href="/schedules">View All Schedules</Link>
                  </Button>
                )}
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {/* === Conditional Rendering Logic === */}
            {(() => {
              // IIFE for logging and conditional rendering
              if (role === "TUTOR" || role === "STUDENT") {
                // Check if schedules array exists and is not empty before rendering component
                if (schedules && schedules.length > 0) {
                  console.log(
                    "DEBUG HomePage Component: Rendering ScheduleComponent for Tutor/Student"
                  ); // LOG 18
                  return (
                    <ScheduleComponent
                      schedules={schedules} // Pass the fetched schedules
                      showTutorColumn={showTutorColumn}
                      showStudentColumn={showStudentColumn}
                    />
                  );
                } else {
                  console.log(
                    "DEBUG HomePage Component: No upcoming schedules to display for Tutor/Student."
                  ); // LOG 19
                  return (
                    <p className="p-6 text-center text-muted-foreground italic">
                      You have no upcoming schedules.
                    </p>
                  );
                }
              } else if (role === "ADMIN") {
                console.log(
                  "DEBUG HomePage Component: Rendering Admin placeholder."
                ); // LOG 20
                return (
                  <div className="p-6 text-center text-muted-foreground italic">
                    Admin overview section can be added here.
                  </div>
                );
              } else {
                console.log(
                  "DEBUG HomePage Component: Rendering login prompt."
                ); // LOG 21
                return (
                  <div className="p-6 text-center text-muted-foreground italic">
                    Log in to view your personalized schedule.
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
