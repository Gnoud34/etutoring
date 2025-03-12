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
  const { id } = useParams(); // Dùng useParams() thay vì nhận từ props
  const [student, setStudent] = useState<Student | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStudent() {
      if (!id) return; // Kiểm tra nếu ID không tồn tại

      try {
        const response = await fetch(`/api/students/${id}`); // Đúng URL API
        if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
        const data = await response.json();
        setStudent(data);
      } catch (error) {
        setError(error instanceof Error ? error.message : "Failed to load student info");
      }
    }

    fetchStudent();
  }, [id]); // Theo dõi thay đổi của ID

  if (error) return <div>Error: {error}</div>;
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
