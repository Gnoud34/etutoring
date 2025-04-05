import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";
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

// --- Types/Interfaces---
type UserRole = "ADMIN" | "TUTOR" | "STUDENT" | null;
interface UserData {
  id: string;
  fullName: string | null;
  email: string;
  role: UserRole;
  avatarUrl?: string | null;
  username?: string | null;
  gender?: string | null;
  dateOfBirth?: string | null;
  phoneNumber?: string | null;
  address?: string | null;
}
interface HomepageData {
  user: UserData | null;
  role: UserRole;
  tutorCount: number;
  studentCount: number;
  error?: string;
}
interface JwtPayload {
  userId: string;
  iat: number;
  exp: number;
}

// --- Hàm Helper ---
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
  value: string | null | undefined,
  fallback = "-"
): React.ReactNode => {
  return value ? (
    value
  ) : (
    <span className="italic text-muted-foreground">{fallback}</span>
  );
};

// --- Hàm lấy dữ liệu phía Server ---
async function getHomepageServerData(): Promise<HomepageData> {
  console.log("\n--- [Homepage Data Fetch] ---");
  const tokenCookie = (await cookies()).get("session_token");
  const JWT_SECRET = process.env.JWT_SECRET;
  let user: UserData | null = null;
  let role: UserRole = null;
  let tutorCount = 0;
  let studentCount = 0;
  let errorMsg: string | undefined = undefined;
  console.log(
    "DEBUG Homepage: Reading JWT_SECRET:",
    JWT_SECRET ? `Present (length ${JWT_SECRET.length})` : "MISSING!"
  );
  if (tokenCookie?.value && JWT_SECRET) {
    const tokenValue = tokenCookie.value;
    console.log(
      `DEBUG Homepage: Found session_token cookie: ${tokenValue.substring(
        0,
        15
      )}...`
    );
    try {
      console.log("DEBUG Homepage: Verifying JWT...");
      const payload = jwt.verify(tokenValue, JWT_SECRET) as JwtPayload;
      const userId = payload.userId;
      console.log(`DEBUG Homepage: JWT verified. User ID: ${userId}`);
      console.log(
        `DEBUG Homepage: Checking DB session for token: ${tokenValue.substring(
          0,
          15
        )}...`
      );
      const dbSession = await prisma.session.findFirst({
        where: {
          userId: userId,
          sessionToken: tokenValue,
          expiresAt: { gt: new Date() },
        },
      });
      if (dbSession) {
        console.log(
          `DEBUG Homepage: DB session valid. Session ID: ${dbSession.id}`
        );
        console.log(`DEBUG Homepage: Fetching user details for ID: ${userId}`);
        const userDataFromDb = await prisma.user.findUnique({
          where: { id: userId },
          select: {
            id: true,
            fullName: true,
            email: true,
            role: true,
            avatarUrl: true,
            username: true,
            gender: true,
            dateOfBirth: true,
            phoneNumber: true,
            address: true,
          },
        });
        if (userDataFromDb) {
          console.log(
            `DEBUG Homepage: User details found for ${userDataFromDb.email}`
          );
          const fetchedRole = userDataFromDb.role as UserRole;
          if (
            fetchedRole &&
            ["ADMIN", "TUTOR", "STUDENT"].includes(fetchedRole)
          ) {
            role = fetchedRole;
          } else {
            role = null;
          }
          const dobFormatted =
            userDataFromDb.dateOfBirth?.toISOString().split("T")[0] ?? null;
          user = {
            id: userDataFromDb.id,
            fullName: userDataFromDb.fullName,
            email: userDataFromDb.email,
            role: role,
            avatarUrl: userDataFromDb.avatarUrl,
            username: userDataFromDb.username,
            gender: userDataFromDb.gender,
            dateOfBirth: dobFormatted,
            phoneNumber: userDataFromDb.phoneNumber,
            address: userDataFromDb.address,
          };
          console.log(
            "DEBUG Homepage: Constructed user object:",
            user ? "Yes" : "No"
          );
        } else {
          console.error(
            `DEBUG Homepage: ERROR - User ID ${userId} from valid session NOT FOUND in User table.`
          );
          errorMsg = "Tài khoản không tồn tại trong hệ thống.";
          user = null;
          role = null;
        }
      } else {
        console.warn(
          `DEBUG Homepage: DB session not found or expired for token: ${tokenValue.substring(
            0,
            15
          )}...`
        );
        user = null;
        role = null;
      }
    } catch (error) {
      console.error(
        "DEBUG Homepage: Error during JWT verify or DB query:",
        error
      );
      if (error instanceof jwt.TokenExpiredError) {
        errorMsg = "Phiên đăng nhập đã hết hạn.";
      } else if (error instanceof jwt.JsonWebTokenError) {
        errorMsg = "Token không hợp lệ.";
      } else {
        errorMsg = "Lỗi xác thực hoặc lấy dữ liệu.";
      }
      user = null;
      role = null;
    }
  } else {
    if (!tokenCookie?.value)
      console.log("DEBUG Homepage: No session_token cookie found.");
    if (!JWT_SECRET) console.error("DEBUG Homepage: JWT_SECRET is missing!");
  }
  try {
    tutorCount = await prisma.user.count({ where: { role: "TUTOR" } });
    studentCount = await prisma.user.count({ where: { role: "STUDENT" } });
    console.log(
      `DEBUG Homepage: Counts - Tutors: ${tutorCount}, Students: ${studentCount}`
    );
  } catch (error) {
    console.error("DEBUG Homepage: Error fetching counts:", error);
    if (!errorMsg) errorMsg = "Lỗi khi lấy dữ liệu thống kê.";
  }
  console.log("--- [Homepage Data Fetch END] ---");
  return { user, role, tutorCount, studentCount, error: errorMsg };
}

// --- Component Trang Chủ (Server Component) ---
export default async function HomePage() {
  const { user, role, tutorCount, studentCount, error } =
    await getHomepageServerData();
  const displayName = user?.fullName || user?.email || null;

  if (error && !user) {
    return (
      <div className="container mx-auto p-4 pt-10 text-center text-red-600">
        {" "}
        <AlertCircle className="h-10 w-10 mb-2 mx-auto" />{" "}
        <p className="font-medium">Không thể tải dữ liệu trang chủ</p>{" "}
        <p className="text-sm">{error}</p>{" "}
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 lg:p-6 space-y-6">
      <h1 className="text-2xl lg:text-3xl font-semibold">
        {displayName
          ? `Chào mừng trở lại, ${displayName}!`
          : "Chào mừng bạn đến với Hệ thống"}
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* --- Card 1: Thông tin người dùng (Cập nhật CardContent) --- */}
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
                {displayName || "Khách"}
              </CardTitle>
              {user && <CardDescription>{user.email}</CardDescription>}
              {user?.role && (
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
            {/* {user && <Button variant="outline" size="sm">Edit Profile</Button>} */}
          </CardHeader>
          {/* --- SỬA PHẦN CardContent Ở ĐÂY --- */}
          <CardContent className="pt-4 text-sm border-t">
            {!user ? (
              <div className="text-muted-foreground p-6 text-center space-y-2 min-h-[100px] flex flex-col justify-center items-center">
                <Users className="h-10 w-10" />
                <p>Thông tin chi tiết sẽ hiển thị khi bạn đăng nhập.</p>
              </div>
            ) : (
              // Sử dụng grid 2 cột cho thông tin chi tiết
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
                <div>
                  <dt className="text-muted-foreground">Username</dt>
                  <dd className="font-medium">{renderDetail(user.username)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Giới tính</dt>
                  <dd className="font-medium">{renderDetail(user.gender)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Ngày sinh</dt>
                  <dd className="font-medium">
                    {renderDetail(user.dateOfBirth)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Điện thoại</dt>
                  <dd className="font-medium">
                    {renderDetail(user.phoneNumber)}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  {" "}
                  {/* Địa chỉ chiếm 2 cột */}
                  <dt className="text-muted-foreground">Địa chỉ</dt>
                  <dd className="font-medium">{renderDetail(user.address)}</dd>
                </div>
              </dl>
            )}
          </CardContent>
        </Card>

        {/* --- Card 2: Thống kê--- */}
        <Card className="lg:col-span-1 shadow-sm">
          <CardHeader>
            {" "}
            <CardTitle>Thống kê</CardTitle>{" "}
            <CardDescription>Tổng quan</CardDescription>{" "}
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
                    Tổng Gia sư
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
                    Tổng Sinh viên
                  </p>{" "}
                  <p className="text-2xl font-bold">{studentCount}</p>{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3 shadow-sm">
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <CalendarClock className="h-5 w-5 text-primary" /> Thời khóa biểu{" "}
            </CardTitle>{" "}
            <CardDescription>
              {" "}
              {user
                ? "Lịch trình của bạn sẽ hiển thị ở đây."
                : "Đăng nhập để xem thời khóa biểu."}{" "}
            </CardDescription>{" "}
          </CardHeader>
          <CardContent className="min-h-[300px] flex items-center justify-center text-center bg-muted/30 rounded-b-lg">
            <p className="text-muted-foreground italic">
              Nội dung thời khóa biểu sẽ được bổ sung sau.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
