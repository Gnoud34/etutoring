'use client'

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";

interface Student {
  fullName: string;
  gender: string | null;
  dateOfBirth: string | null;
  phoneNumber: string | null;
  address: string | null;
}

export default function StudentDetailPage() {
  const { id } = useParams(); 
  const [student, setStudent] = useState<Student | null>(null);

  useEffect(() => {
    async function fetchStudent() {
      if (!id) return; 

      try {
        const response = await fetch(`/api/students/${id}`); // Đúng URL API
        if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
        const data = await response.json();
        setStudent(data);
      } catch (error) {
        console.error("Failed to load tutor info", error);
    }
    }

    fetchStudent();
  }, [id]); // Theo dõi thay đổi của ID

  if (!student) return <div>Loading student info...</div>;

  return (
    <div>
      <h1>Student Info</h1>
      <h2>{student.fullName}</h2>
      <p>Gender: {student.gender}</p>
      <p>Date of Birth: {student.dateOfBirth}</p>
      <p>Phone: {student.phoneNumber}</p>
      <p>Address: {student.address}</p>
    </div>
  );
}
