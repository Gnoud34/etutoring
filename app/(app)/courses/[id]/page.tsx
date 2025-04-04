'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

type Course = {
  id: string;
  name: string;
  description?: string;
  tutor?: {
    fullName: string;
    email: string;
  };
  createdAt: string;
  students: Array<{
    student: {
      id: string;
      fullName: string;
      email: string;
    };
  }>;
  schedules: Array<{
    id: string;
    startTime: string;
    endTime: string;
    description?: string;
  }>;
};

export default function CoursePage() {
  const { id } = useParams();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const response = await fetch(`/api/courses/${id}`);
        if (!response.ok) throw new Error('Failed to fetch course');
        const data = await response.json();
        setCourse(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load course');
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchCourse();
  }, [id]);

  if (loading) return <p>Loading course details...</p>;
  if (error) return <p className="text-red-500">Error: {error}</p>;
  if (!course) return <p>Course not found</p>;

  return (
    <div>
      <div>
        <h1>{course.name}</h1>
        <Link
          href={`/courses/${id}/edit`}

        >
          Edit Course
        </Link>
      </div>

      <div >
        <h2>Course Information</h2>
        <p>Description: {course.description || 'N/A'}</p>
        <p> {new Date(course.createdAt).toLocaleDateString()}</p>
        {course.tutor && (
          <p>Tutor: {course.tutor.fullName} ({course.tutor.email})</p>
        )}
      </div>

      <div>
        <h2 >Enrolled Students ({course.students.length})</h2>
        {course.students.length > 0 ? (
          <div>
            {course.students.map(({ student }) => (
              <div key={student.id} >
                <h3 >{student.fullName}</h3>
                <p>{student.email}</p>
              </div>
            ))}
          </div>
        ) : (
          <p >No students enrolled yet</p>
        )}
      </div>

      <div>
        <h2 >Class Schedule</h2>
        {course.schedules.length > 0 ? (
          <div>
            {course.schedules.map(schedule => (
              <div key={schedule.id} >

              </div>
            ))}
          </div>
        ) : (
          <p>No schedules available</p>
        )}
      </div>
    </div>
  );
}
