import { NextResponse } from "next/server";
import {prisma} from "@/lib/prisma";
import { cookies } from "next/headers";

export async function POST() {
  const cookieStore = cookies();
  const sessionId = (await cookieStore).get("session_id")?.value;

  if (!sessionId) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  // Xóa session khỏi database
  await prisma.session.delete({ where: { id: sessionId } }).catch(() => {});

  // Xóa cookie session_id trên client
  (
    await // Xóa cookie session_id trên client
    cookieStore
  ).set("session_id", "", { expires: new Date(0), path: "/" });

  return NextResponse.json({ message: "Logout successful" });
}
