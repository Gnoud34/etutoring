import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { cookies } from "next/headers";

export async function POST() {
  const sessionId = cookies().get("session_id")?.value;
  if (!sessionId) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  // Xóa session khỏi database
  await prisma.session.deleteMany({ where: { id: sessionId } });

  // Xóa cookie trên client
  cookies().set("session_id", "", { expires: new Date(0), path: "/" });

  return NextResponse.json({ message: "Logout successful" });
}
