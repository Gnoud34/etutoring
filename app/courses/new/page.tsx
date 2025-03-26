/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

// Định nghĩa kiểu dữ liệu
interface Tutor {
  id: string;
  fullName: string;
}

interface Student {
  id: string;
  fullName: string;
  email: string;
  avatarUrl: string;
}

export default function CreateCourse() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [tutorId, setTutorId] = useState("");
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/tutors")
      .then((res) => res.json())
      .then((data: Tutor[]) => setTutors(data))
      .catch((error) => console.error("Cant load tutors:", error));

    fetch("/api/students")
      .then((res) => res.json())
      .then((data: Student[]) => setStudents(data))
      .catch((error) => console.error("Cant load students:", error));
  }, []);

  const handleCheckboxChange = (studentId: string) => {
    setSelectedStudents((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Submitting course:", { name, description, tutorId, selectedStudents });

    const res = await fetch("/api/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description, tutorId, studentIds: selectedStudents }),
    });

    const data = await res.json();
    console.log("Response from API:", data);

    if (res.ok) {
      router.push("/courses");
    } else {
      console.error("Error:", data);
    }
  };

  return (
    <div>
      <h1>Create Course</h1>
      <form onSubmit={handleSubmit}>
        <input type="text" placeholder="Course Name" value={name} onChange={(e) => setName(e.target.value)} required />
        <textarea placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />

        {/* Chọn Tutor */}
        <select value={tutorId} onChange={(e) => setTutorId(e.target.value)} required>
          <option value="">Chọn Tutor</option>
          {tutors.map((tutor) => (
            <option key={tutor.id} value={tutor.id}>
              {tutor.fullName}
            </option>
          ))}
        </select>

        {/* Danh sách sinh viên dưới dạng bảng */}
        <table style={{ width: "100%", marginTop: "20px", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th>Full Name</th>
              <th>Avatar</th>
              <th>Email</th>
              <th>Chọn</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student.id}>
                <td>{student.fullName}</td>
                <td>
                  <Image 
                    src={student.avatarUrl} 
                    alt={student.fullName} 
                    width={50} 
                    height={50} 
                    className="rounded-full"
                  />
                </td>
                <td>{student.email}</td>
                <td>
                  <input
                    type="checkbox"
                    checked={selectedStudents.includes(student.id)}
                    onChange={() => handleCheckboxChange(student.id)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <button type="submit">Create</button>
      </form>
    </div>
  );
}
