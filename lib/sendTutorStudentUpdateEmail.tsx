import nodemailer from "nodemailer";

export async function sendTutorStudentUpdateEmail({
  tutorEmail,
  tutorName,
  studentEmail,
  studentName,
}: {
  tutorEmail: string;
  tutorName: string;
  studentEmail: string;
  studentName: string;
}) {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: true,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const tutorMail = transporter.sendMail({
    from: '"TutorPro" <hello@digii.vn>',
    to: tutorEmail,
    subject: "You have a new Student",
    html: `<p>Hello ${tutorName},</p>${studentName}<p> is your new student<b></b>.</p>`,
  });

  const studentMail = transporter.sendMail({
    from: '"TutorPro" <hello@digii.vn>',
    to: studentEmail,
    subject: "You have a new tutor",
    html: `<p>Hello ${studentName},</p>${tutorName}</b><p> is your new tutor<b>.</p>`,
  });

  await Promise.all([tutorMail, studentMail]);
}
