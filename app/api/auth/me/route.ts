import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";

export async function GET() {
  const cookieStore = cookies();
  const sessionId = (await cookieStore).get("session_id")?.value;

  if (!sessionId) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    include: { user: true },
  });

  if (!session || new Date(session.expiresAt) < new Date()) {
    (await cookieStore).set("session_id", "", { expires: new Date(0), path: "/" });
    return NextResponse.json({ error: "Session expired" }, { status: 401 });
  }

  return NextResponse.json({ user: session.user });
}
