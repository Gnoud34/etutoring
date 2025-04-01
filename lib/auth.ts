// /lib/auth.ts
import type { NextRequest } from "next/server";
import {prisma} from "@/lib/prisma";

export async function getUserFromRequest(req: NextRequest) {
  const cookies = await req.cookies;
  const sessionId = cookies.get("session_id")?.value;

  if (!sessionId) return null;

  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    include: { user: true },
  });

  return session?.user;
}
