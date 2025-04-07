import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = process.env.JWT_SECRET;
const publicPaths = ["/landing", "/login" ];

interface AuthInfo {
  userId: string;
  role: string;
}

async function verifyTokenAndGetAuthInfo(
  token: string,
  secret: string
): Promise<AuthInfo | null> {
  const secretKey = new TextEncoder().encode(secret);
  try {
    const { payload } = await jwtVerify(token, secretKey);
    if (
      payload?.userId &&
      typeof payload.userId === "string" &&
      payload?.role &&
      typeof payload.role === "string"
    ) {
      return { userId: payload.userId, role: payload.role };
    }
    return null;
  } catch {
    return null;
  }
}

const allowedTutorPrefixes = [
  "/",
  "/students",
  "/schedules",
  "/documents",
  "/blogs",
  "/chat",
  "/profile",
];
const allowedStudentPrefixes = [
  "/",
  "/schedules",
  "/documents",
  "/blogs",
  "/chat",
  "/profile",
];

function isPathAllowed(pathname: string, allowedPrefixes: string[]): boolean {
  if (pathname === "/") return true;
  return allowedPrefixes.some(
    (prefix) =>
      prefix !== "/" &&
      (pathname === prefix || pathname.startsWith(prefix + "/"))
  );
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const token = request.cookies.get("session_token")?.value;
  const isPublicPage = publicPaths.some((path) => pathname === path);

  if (isPublicPage) {
    if (token && (pathname === "/login" || pathname === "/landing")) {
      if (JWT_SECRET) {
        const authInfo = await verifyTokenAndGetAuthInfo(token, JWT_SECRET);
        if (authInfo) {
          return NextResponse.redirect(new URL("/", request.url));
        }
      }
    }
    return NextResponse.next();
  }

  if (!token || !JWT_SECRET) {
    const redirectUrl = new URL("/landing", request.url);
    redirectUrl.searchParams.set("redirectedFrom", pathname);
    return NextResponse.redirect(redirectUrl);
  }

  const authInfo = await verifyTokenAndGetAuthInfo(token, JWT_SECRET);

  if (!authInfo) {
    const response = NextResponse.redirect(new URL("/landing", request.url));
    response.cookies.delete("session_token");
    return response;
  }

  const { role } = authInfo;

  if (role === "ADMIN") {
    return NextResponse.next();
  }

  if (role === "TUTOR") {
    if (isPathAllowed(pathname, allowedTutorPrefixes)) {
      return NextResponse.next();
    } else {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  if (role === "STUDENT") {
    if (isPathAllowed(pathname, allowedStudentPrefixes)) {
      return NextResponse.next();
    } else {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  const response = NextResponse.redirect(new URL("/landing", request.url));
  response.cookies.delete("session_token");
  return response;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|images|favicon.ico).*)"],
};
