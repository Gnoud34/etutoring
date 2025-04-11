import { type NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

const prisma = new PrismaClient();

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN_STR = process.env.JWT_EXPIRES_IN;

let JWT_EXPIRES_IN_SECONDS: number | undefined;

if (!JWT_SECRET) {
  console.error(
    "\nFATAL ERROR: Environment variable JWT_SECRET is not defined.\n"
  );
}

if (!JWT_EXPIRES_IN_STR) {
  console.error(
    "\nFATAL ERROR: Environment variable JWT_EXPIRES_IN is not defined.\n"
  );
} else {
  JWT_EXPIRES_IN_SECONDS = Number.parseInt(JWT_EXPIRES_IN_STR, 10);
  if (Number.isNaN(JWT_EXPIRES_IN_SECONDS) || JWT_EXPIRES_IN_SECONDS <= 0) {
    console.error(
      `\nFATAL ERROR: Invalid JWT_EXPIRES_IN value: "${JWT_EXPIRES_IN_STR}".`
    );
    JWT_EXPIRES_IN_SECONDS = undefined;
  }
}

export async function POST(req: NextRequest) {
  if (!JWT_SECRET || !JWT_EXPIRES_IN_SECONDS) {
    console.error(
      "Login API Error: JWT_SECRET or JWT_EXPIRES_IN configuration is missing or invalid."
    );
    return NextResponse.json(
      { message: "Server configuration error." },
      { status: 500 }
    );
  }

  try {
    const body = await req.json();
    const { identifier, password } = body;

    if (!identifier || !password) {
      return NextResponse.json(
        { message: "Please provide username/email and password." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ username: identifier }, { email: identifier }],
      },
    });

    if (!user) {
      console.warn(
        `Login attempt failed: User not found for identifier "${identifier}"`
      );
      return NextResponse.json(
        { message: "Invalid login credentials." },
        { status: 401 }
      );
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      console.warn(
        `Login attempt failed: Invalid password for user "${user.username}" (ID: ${user.id})`
      );
      return NextResponse.json(
        { message: "Invalid login credentials." },
        { status: 401 }
      );
    }

    const payload = {
      userId: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    };

    const token = jwt.sign(payload, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN_SECONDS,
    });

    const expires = new Date(Date.now() + JWT_EXPIRES_IN_SECONDS * 1000);

    try {
      await prisma.session.create({
        data: {
          userId: user.id,
          sessionToken: token,
          expiresAt: expires,
        },
      });
      console.log(`Session created successfully in DB for user ${user.id}`);
    } catch (dbError) {
      console.error(
        "\n!!! DATABASE ERROR while creating session:",
        JSON.stringify(dbError, null, 2),
        "\n"
      );
      return NextResponse.json(
        { message: "Internal error creating login session." },
        { status: 500 }
      );
    }

    (await cookies()).set("session_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      expires: expires,
      path: "/",
    });

    console.log(
      `User logged in successfully: ${user.username} (ID: ${user.id})`
    );
    return NextResponse.json(
      {
        message: "Login successful!",
        user: {
          id: user.id,
          name: user.fullName,
          username: user.username,
          email: user.email,
          role: user.role,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("\n!!! UNEXPECTED ERROR in Login API:", error, "\n");

    if (error instanceof SyntaxError && error.message.includes("JSON")) {
      return NextResponse.json(
        { message: "Invalid data submitted (Invalid JSON)." },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { message: "An unexpected error occurred." },
      { status: 500 }
    );
  } finally {
    await prisma
      .$disconnect()
      .catch((e) => console.error("Error disconnecting Prisma:", e));
  }
}
