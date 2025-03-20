'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Course {
  id: string;
  name: string;
  description?: string;
  tutor?: { fullName: string };
  createdAt: string;
}

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCourses() {
      try {
        const response = await fetch('/api/courses');
        if (!response.ok) throw new Error(`Error: ${response.status}`);
        const data = await response.json();
        setCourses(data);
      } catch (error) {
        setError(error instanceof Error ? error.message : 'Failed to load courses');
      } 
    }

    fetchCourses();
  }, []);

  if (error) return <p>Error: {error}</p>;

  return (
    <div>
      <h1>List Courses:</h1>
      <Link href="/courses/new" style={{ fontWeight: 'bold' }} >Tạo khóa học</Link>
      <ul>
        {courses.map((course) => (
          <li key={course.id}>
            <Link href={`/courses/${course.id}`}>
              <span style={{ fontWeight: 'bold' }}>{course.name}</span>
            </Link>
            {course.tutor && <p>Tutor: {course.tutor.fullName}</p>}
            <p>Created at: {new Date(course.createdAt).toLocaleDateString()}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
