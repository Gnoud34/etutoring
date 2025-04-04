
import { Resend } from "resend";
import { TutorStudentUpdateEmail } from "@/components/emails/TutorStudentUpdateEmail";

const resend = new Resend(process.env.RESEND_API_KEY!);

export async function sendTutorStudentUpdateEmail({
    tutorName,
    studentName,
    email,
}: {
    tutorName: string;
    studentName: string;
    email: string;
}) {
    try {
        await resend.emails.send({
            from: "",
            to: email,
            subject: "Tutor-Student Assignment Updated",
            react: TutorStudentUpdateEmail({ tutorName, studentName }),
        });
    } catch (error) {
        console.error("Error sending email:", error);
        throw error;
    }
}
