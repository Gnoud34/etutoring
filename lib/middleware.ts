import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {prisma} from '@/lib/prisma';

export async function middleware(request: NextRequest) {
  const sessionId = request.cookies.get('session_id')?.value;
  const publicPaths = ['/login', '/register', '/unauthorized'];
  const currentPath = request.nextUrl.pathname;

  // Nếu đang ở trang public, bỏ qua middleware
  if (publicPaths.includes(currentPath)) {
    return NextResponse.next();
  }

  if (!sessionId) {
    return redirectToLogin(request);
  }

  try {
    // Lấy session từ database
    const session = await prisma.session.findUnique({
      where: { id: sessionId },
    });

    if (!session) {
      console.warn(`⚠️ Không tìm thấy session ${sessionId}, redirect về login`);
      return redirectToLogin(request, true);
    }

    // Kiểm tra session có hết hạn không?
    if (session.expiresAt < new Date()) {
      console.warn(`⚠️ Session ${sessionId} đã hết hạn, redirect về login`);
      return redirectToLogin(request, true);
    }

    // Kiểm tra role người dùng
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { role: true },
    });

    if (!user) {
      console.warn(`⚠️ Không tìm thấy user có session ${sessionId}, redirect về login`);
      return redirectToLogin(request, true);
    }

    // Kiểm tra quyền truy cập
    if (!hasAccess(currentPath, user.role)) {
      console.warn(`⚠️ User role ${user.role} không có quyền vào ${currentPath}`);
      return NextResponse.redirect(new URL('/unauthorized', request.url));
    }

    return NextResponse.next();
  } catch (error) {
    console.error('❌ Middleware Error:', error);
    return redirectToLogin(request, true);
  }
}

function redirectToLogin(request: NextRequest, clearCookie = false) {
  const loginUrl = new URL('/login', request.url);
  const response = NextResponse.redirect(loginUrl);

  if (clearCookie) {
    response.cookies.delete('session_id');
  }

  return response;
}

function hasAccess(url: string, role: string): boolean {
  if (role === 'ADMIN') return true;

  const tutorPaths = ['/students', '/courses'];
  if (role === 'TUTOR') return tutorPaths.some(path => url.startsWith(path));

  const studentPaths = ['/schedules', '/assignments'];
  if (role === 'STUDENT') return studentPaths.some(path => url.startsWith(path));

  return false;
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
