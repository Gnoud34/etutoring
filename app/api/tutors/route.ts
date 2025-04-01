import {prisma} from "@/lib/prisma";
import { NextResponse } from "next/server";


export async function GET() {

      const tutors = await prisma.user.findMany({
        where: { role: "TUTOR" },
      });
      return NextResponse.json(tutors);
    } 
  