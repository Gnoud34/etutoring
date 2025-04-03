"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";

interface Schedule {
  id: string;
  startTime: string;
  endTime: string;
  attendance: boolean | null;
  note: string | null;
  tutorName: string; // Thêm trường để hiển thị tên tutor
}

interface Student {
  fullName: string;
  gender: string | null;
  dateOfBirth: string | null;
  phoneNumber: string | null;
  address: string | null;
  schedules: Schedule[];
}

export default function StudentDetailPage() {
  const { id } = useParams();
  const [student, setStudent] = useState<Student | null>(null);

  useEffect(() => {
    async function fetchStudent() {
      if (!id) return;

      try {
        const response = await fetch(`/api/students/${id}`);
        if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
        const data = await response.json();
        setStudent(data);
      } catch (error) {
        console.error("Failed to load student info", error);
      }
    }

    fetchStudent();
  }, [id]);

  if (!student) return <div>Loading student info...</div>;

  return (
    <div>
      <h1>Student Info</h1>
      <h2>{student.fullName}</h2>
      <p>Gender: {student.gender}</p>
      <p>Date of Birth: {student.dateOfBirth}</p>
      <p>Phone: {student.phoneNumber}</p>
      <p>Address: {student.address}</p>

      <h2>Schedules</h2>
      {student.schedules.length > 0 ? (
        <ul>
          {student.schedules.map((schedule) => (
            <li key={schedule.id}>
              <p><strong>Tutor:</strong> {schedule.tutorName}</p> {/* Hiển thị tên tutor */}
              {new Date(schedule.startTime).toLocaleString()} - {new Date(schedule.endTime).toLocaleString()}
              <p><strong>Attendance:</strong> {schedule.attendance ? "Yes" : "No"}</p>
              <p><strong>Note:</strong> {schedule.note || "No notes"}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p>No schedules found for this student.</p>
      )}
    </div>
  );
}
