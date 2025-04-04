import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendTutorStudentUpdateEmail } from "@/lib/emails/sendTutorStudentUpdateEmail";


export async function GET() {
    try {
        // Lấy danh sách tutor và tutor-student
        const tutorStudents = await prisma.tutorStudent.findMany({
            include: {
                Student: {
                    select: {
                        fullName: true,
                        email: true,
                    },
                },
                Tutor: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true,
                    },
                },
            },
        });

        const tutors = await prisma.user.findMany({
            where: {
                role: "TUTOR",
            },
            select: {
                id: true,
                fullName: true,
                email: true,
            },
        });

        return NextResponse.json({ tutorStudents, tutors });
    } catch (error) {
        console.error("Error fetching tutor students:", error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}


// export async function PUT(req: Request) {
//     try {
//         const { updates } = await req.json();

//         // Validate 'updates' format
//         if (typeof updates !== 'object' || updates === null) {
//             return NextResponse.json({ error: 'Invalid data format' }, { status: 400 });
//         }

//         const updatePromises = Object.entries(updates).map(async ([tutorStudentId, newTutorId]) => {
//             if (typeof tutorStudentId !== 'string' || typeof newTutorId !== 'string') {
//                 return { error: 'Invalid tutorStudentId or tutorId format' };
//             }

//             const tutorStudent = await prisma.tutorStudent.findUnique({
//                 where: { id: tutorStudentId },
//                 include: {
//                     Student: {
//                         select: {
//                             fullName: true,
//                             email: true,
//                         }
//                     }
//                 }
//             });

//             if (!tutorStudent) {
//                 return { error: `TutorStudent with id ${tutorStudentId} not found` };
//             }

//             const newTutor = await prisma.user.findUnique({
//                 where: { id: newTutorId },
//                 select: {
//                     fullName: true,
//                     email: true,
//                 }
//             })

//             if (!newTutor) {
//                 return { error: `Tutor with id ${newTutorId} not found` };
//             }

//             // Update the tutor-student relationship
//             await prisma.tutorStudent.update({
//                 where: { id: tutorStudentId },
//                 data: { tutorId: newTutorId },
//             });

//             try {
//                 // Send notification email to affected parties
//                 await sendTutorStudentUpdateEmail({
//                     tutorName: newTutor.fullName,
//                     studentName: tutorStudent.Student.fullName,
//                     email: tutorStudent.Student.email,
//                 });
//                 console.log("Email sent successfully!");
//             } catch (error) {
//                 console.error("Error sending email:", error);
//                 return { error: `Failed to send email for ${tutorStudent.Student.fullName}` };
//             }

//             return { success: true };
//         });

//         const results = await Promise.all(updatePromises);

//         // Check for errors during updates
//         const errors = results.filter(result => result.error);
//         if (errors.length > 0) {
//             return NextResponse.json({ error: errors }, { status: 400 });
//         }

//         return NextResponse.json({ message: 'Successfully updated tutor-student assignments' });
//     } catch (error) {
//         console.error("Error updating tutor-student:", error);
//         return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
//     }
// }


export async function PUT(req: Request) {
    try {
      const { tutorId, studentIds } = await req.json();
  
      // Validate input
      if (!tutorId || !studentIds || !Array.isArray(studentIds)) {
        return NextResponse.json(
          { error: 'Invalid request data. tutorId and studentIds array are required.' },
          { status: 400 }
        );
      }
  
      // Check if tutor exists
      const tutor = await prisma.user.findUnique({
        where: { id: tutorId, role: 'TUTOR' },
      });
  
      if (!tutor) {
        return NextResponse.json(
          { error: 'Tutor not found or invalid tutor ID' },
          { status: 404 }
        );
      }
  
      // Check if all students exist
      const existingStudents = await prisma.user.findMany({
        where: {
          id: { in: studentIds },
          role: 'STUDENT',
        },
        select: {
          id: true,
          fullName: true,
          email: true,
        },
      });
  
      if (existingStudents.length !== studentIds.length) {
        const missingStudents = studentIds.filter(
          id => !existingStudents.some(s => s.id === id)
        );
        return NextResponse.json(
          { error: `Some students not found: ${missingStudents.join(', ')}` },
          { status: 404 }
        );
      }
  
      // Process updates in a transaction
      const results = await prisma.$transaction(async (tx) => {
        // 1. Delete existing tutor-student relationships for these students
        await tx.tutorStudent.deleteMany({
          where: {
            studentId: { in: studentIds },
          },
        });
  
        // 2. Create new relationships with the new tutor
        const createPromises = studentIds.map(studentId =>
          tx.tutorStudent.create({
            data: {
              tutorId,
              studentId,
            },
            include: {
              Student: {
                select: {
                  fullName: true,
                  email: true,
                },
              },
            },
          })
        );
  
        const createdRelations = await Promise.all(createPromises);
  
        // // 3. Send notification emails
        // const emailPromises = createdRelations.map(relation =>
        //   sendTutorStudentUpdateEmail({
        //     tutorName: tutor.fullName,
        //     studentName: relation.Student.fullName,
        //     email: relation.Student.email,
        //   }).catch(e => {
        //     console.error(`Failed to send email to ${relation.Student.email}:`, e);
        //     return null;
        //   })
        // );
  
        // await Promise.all(emailPromises);
  
        return createdRelations;
      });
  
      return NextResponse.json({
        success: true,
        updatedCount: results.length,
        message: `Successfully assigned ${results.length} students to tutor ${tutor.fullName}`,
      });
    } catch (error) {
      console.error('Error in tutor-student assignment:', error);
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }
  }
