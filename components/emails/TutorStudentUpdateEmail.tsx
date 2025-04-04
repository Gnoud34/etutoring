
import  {Html}  from "@react-email/html";
import  {Text } from "@react-email/text";

export const TutorStudentUpdateEmail = ({ tutorName, studentName }: { tutorName: string; studentName: string }) => (
  <Html>
    <Text>
      Hello,
      The tutor-student assignment has been updated. 
      Tutor: {tutorName}
      Student: {studentName}
    </Text>
  </Html>
);
