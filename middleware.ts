// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const JWT_SECRET = process.env.JWT_SECRET;
const publicPaths = ['/landing', '/login'];

async function verifyToken(token: string, secret: string): Promise<unknown> {
    try {
        const secretKey = new TextEncoder().encode(secret);
        const { payload } = await jwtVerify(token, secretKey);
        return payload;
    } catch (error) {
        return null;
    }
}

export async function middleware(request: NextRequest) {
    const pathname = request.nextUrl.pathname;
    const token = request.cookies.get('session_token')?.value;
    const isPublicPath = publicPaths.some(path =>
        pathname === path || (path !== '/' && pathname.startsWith(path + '/'))
    );

    if (isPublicPath) {
        if ((pathname === '/login') && token) {
            if (JWT_SECRET) {
                const payload = await verifyToken(token, JWT_SECRET);
                if (payload) {
                    return NextResponse.redirect(new URL('/', request.url));
                }
            }
        }
        return NextResponse.next();
    }

    if (!token) {
        const redirectUrl = new URL('/landing', request.url);
        return NextResponse.redirect(redirectUrl);
    }

    if (!JWT_SECRET) {
        console.error("Middleware: JWT_SECRET environment variable is not set!");
        return NextResponse.redirect(new URL('/landing', request.url));
    }

    const payload = await verifyToken(token, JWT_SECRET);

    if (!payload) {
        const response = NextResponse.redirect(new URL('/landing', request.url));
        response.cookies.delete('session_token');
        return response;
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
};