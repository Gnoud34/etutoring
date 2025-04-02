'use client'
import { useEffect, useState } from "react";

interface Schedule {
  id: string;
  startTime: string;
  endTime: string;
  attendance?: boolean;
  note?: string;
  tutorStudent: {
    Student: { fullName: string; email: string };
    Tutor: { fullName: string; email: string };
  };
}

export default function ScheduleList() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);

  useEffect(() => {
    fetch("/api/schedules")
      .then((res) => res.json())
      .then((data) => setSchedules(data.schedules))
      .catch((error) => console.error("Error loading schedules:", error));
  }, []);

  return (
    <div>
      <h1>Schedule List</h1>
      <table >
        <thead>
          <tr>
            <th>Student</th>
            <th>Tutor</th>
            <th>Start Time</th>
            <th>End Time</th>
            <th>Attendance</th>
            <th>Note</th>
          </tr>
        </thead>
        <tbody>
          {schedules.map((schedule) => (
            <tr key={schedule.id}>
              <td>{schedule.tutorStudent.Student.fullName} ({schedule.tutorStudent.Student.email})</td>
              <td>{schedule.tutorStudent.Tutor.fullName} ({schedule.tutorStudent.Tutor.email})</td>
              <td>{new Date(schedule.startTime).toLocaleString()}</td>
              <td>{new Date(schedule.endTime).toLocaleString()}</td>
              <td>{schedule.attendance ? "✔" : "❌"}</td>
              <td>{schedule.note || "N/A"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
