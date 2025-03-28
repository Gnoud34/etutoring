// import { NextRequest, NextResponse } from "next/server";
// import prisma from "@/lib/prisma";
// export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
//   try {
//     const { name, description, studentIds, tutorId } = await req.json();

//     // Update course with new tutor and students
//     const updatedCourse = await prisma.course.update({
//       where: { id: params.id },
//       data: {
//         name,
//         description,
//         tutorId: tutorId ? tutorId : null, // Update tutor
//         students: {
//           // Remove all existing students and add new list
//           set: studentIds.map((studentId: string) => ({
//             id: studentId,
//           })),
//         },
//       },
//       include: {
//         tutor: true,
//         students: {
//           include: { student: true },
//         },
//       },
//     });

//     return NextResponse.json(updatedCourse);
//   } catch (error) {
//     console.error("Error updating course:", error);
//     return NextResponse.json({ error: "Error updating course" }, { status: 500 });
//   }
// }
