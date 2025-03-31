import {NextResponse } from "next/server";
import { cookies } from "next/headers";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function POST() {
  console.log("Logout API called"); 

  try {
    const cookieStore = cookies();
    const tokenCookie = (await cookieStore).get("session_token");

    if (!tokenCookie?.value) {
      console.log("Logout: No session token cookie found. Already logged out.");
      return NextResponse.json(
        { message: "Không tìm thấy phiên đăng nhập." },
        { status: 200 }
      ); 
    }

    const token = tokenCookie.value;

    try {
      const { count } = await prisma.session.deleteMany({
        where: { sessionToken: token },
      });

      if (count > 0) {
        console.log(
          `Logout: Deleted ${count} session record(s) from DB for the provided token.`
        );
      } else {
        console.warn(
          `Logout: No session record found in DB for the provided token, but cookie existed.`
        );
      }
    } catch (dbError) {
      console.error("Logout: Error deleting session from DB:", dbError);
    }

    (
      await 
      cookieStore
    ).set("session_token", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      expires: new Date(0), 
      path: "/",
    });

    console.log("Logout: Instructed browser to clear session cookie.");

    // 5. Trả về response thành công
    return NextResponse.json(
      { message: "Đăng xuất thành công." },
      { status: 200 }
    );
  } catch (error) {
    console.error("\n!!! UNEXPECTED ERROR in /api/logout:", error, "\n");
    return NextResponse.json(
      { message: "Đã xảy ra lỗi không mong muốn khi đăng xuất." },
      { status: 500 }
    );
  } finally {
    // Luôn đóng kết nối Prisma
    await prisma
      .$disconnect()
      .catch((e) =>
        console.error("Error disconnecting Prisma in /api/logout:", e)
      );
  }
}
