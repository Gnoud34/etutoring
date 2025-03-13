/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import router from 'next/router';

interface Student {
  student: { id: string; fullName: string; email: string };
}

interface Schedule {
  id: string;
  date: string;
  topic: string;
}

interface Course {
  id: string;
  name: string;
  description?: string;
  tutor?: { fullName: string; email: string };
  createdAt: string;
  students: Student[];
  schedules: Schedule[];
}

export default function CourseDetailPage({ params }: { params: { id: string } }) {
  const { id } = useParams();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  

  useEffect(() => {
    async function fetchCourse() {
      try {
        const response = await fetch(`/api/courses/${id}`);
        if (!response.ok) throw new Error(`Error: ${response.status}`);
        const data = await response.json();
        setCourse(data);
      } catch (error) {
        setError(error instanceof Error ? error.message : 'Failed to load course details');
      } finally {
        setLoading(false);
      }
    }

    if (id) fetchCourse();
  }, [id]);



  if (loading) return <p>Loading course details...</p>;
  if (error) return <p>Error: {error}</p>;
  if (!course) return <p>Course not found</p>;

  return (
    <div>
      <h1>{course.name}</h1>
      <p><strong>Des:</strong> {course.description || "Không có mô tả"}</p>
      <p><strong>Created at:</strong> {new Date(course.createdAt).toLocaleDateString()}</p>

      {course.tutor && (
        <p>
          <strong>Tutor:</strong> {course.tutor.fullName} ({course.tutor.email})
        </p>
      )}

      <h2>Student list:</h2>
      {course.students.length > 0 ? (
        <ul>
          {course.students.map(({ student }) => (
            <li key={student.id}>
              {student.fullName} - {student.email}
            </li>
          ))}
        </ul>
      ) : (
        <p>Blank.</p>
      )}

      <h2>Schedule:</h2>
      {course.schedules.length > 0 ? (
        <ul>
          {course.schedules.map((schedule) => (
            <li key={schedule.id}>
              {schedule.topic} - {new Date(schedule.date).toLocaleDateString()}
            </li>
          ))}
        </ul>
      ) : (
        <p>Blank.</p>
      )}

      <button onClick={() => fetch(`/api/courses/${params.id}`, { method: "DELETE" })}>
        Xóa khóa học
        
      </button>

    </div>
  );
}
