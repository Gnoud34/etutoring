import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function POST() {
  console.log("Logout API called");

  try {
    const cookieStore = cookies();
    const tokenCookie = (await cookieStore).get("session_token"); // Removed await as cookies() returns the store directly

    if (!tokenCookie?.value) {
      console.log(
        "Logout: No session token cookie found. Already logged out or cookie missing."
      );
      // It's okay if the cookie is missing, the user is effectively logged out.
      // Returning 200 prevents unnecessary error states on the client.
      return NextResponse.json(
        { message: "No active session found." }, // Changed message
        { status: 200 }
      );
    }

    const token = tokenCookie.value;

    // Attempt to delete the session from the database
    try {
      const { count } = await prisma.session.deleteMany({
        where: { sessionToken: token },
      });

      if (count > 0) {
        console.log(
          `Logout: Deleted ${count} session record(s) from DB for the provided token.`
        );
      } else {
        // This might happen if the DB session expired or was deleted manually, but the cookie remained.
        console.warn(
          "Logout: No session record found in DB for the provided token, but a cookie existed."
        );
      }
    } catch (dbError) {
      // Log the error but proceed to clear the cookie, as the main goal is logging the user out client-side.
      console.error("Logout: Error deleting session from DB:", dbError);
    }

    // Always try to clear the cookie
    (await
      // Always try to clear the cookie
      cookieStore).set("session_token", "", {
      // Removed await
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      expires: new Date(0), // Set expiry to the past to delete the cookie
      path: "/",
    });

    console.log("Logout: Instructed browser to clear session cookie.");

    return NextResponse.json(
      { message: "Logout successful." }, // Changed message
      { status: 200 }
    );
  } catch (error) {
    console.error("\n!!! UNEXPECTED ERROR in /api/logout:", error, "\n");
    // Even in case of an unexpected error, try to inform the client about the failure.
    return NextResponse.json(
      { message: "An unexpected error occurred during logout." }, // Changed message
      { status: 500 }
    );
  } finally {
    // Ensure Prisma client disconnects regardless of success or failure.
    await prisma
      .$disconnect()
      .catch((e) =>
        console.error("Error disconnecting Prisma in /api/logout:", e)
      );
  }
}
