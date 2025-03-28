'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';

interface Student {
  id: string;
  fullName: string;
  email: string;
}

interface Tutor {
  id: string;
  fullName: string;
}

interface Course {
  id: string;
  name: string;
  description?: string;
  tutorId?: string;
  students: Student[];
}

export default function EditCoursePage() {
  const { id } = useParams();
  const router = useRouter();
  const [course, setCourse] = useState<Course | null>(null);
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [selectedTutor, setSelectedTutor] = useState<string | undefined>(undefined);
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);

  useEffect(() => {
    async function fetchData() {
      try {
        const [courseRes, tutorsRes, studentsRes] = await Promise.all([
          fetch(`/api/courses/${id}`),
          fetch('/api/tutors'),
          fetch('/api/students')
        ]);

        if (!courseRes.ok || !tutorsRes.ok || !studentsRes.ok) throw new Error('Error fetching data');

        const courseData = await courseRes.json();
        const tutorsData = await tutorsRes.json();
        const studentsData = await studentsRes.json();

        setCourse(courseData);
        setTutors(tutorsData);
        setAllStudents(studentsData);
        setSelectedTutor(courseData.tutorId);
        setSelectedStudents(courseData.students.map((s: Student) => s.id));
      } catch (error) {
        console.error('Error loading data:', error);
      }
    }

    if (id) fetchData();
  }, [id]);

  const handleSave = async () => {
    try {
      const res = await fetch(`/api/courses/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: course?.name, description: course?.description, tutorId: selectedTutor, studentIds: selectedStudents })
      });
      if (!res.ok) throw new Error('Update failed');
      router.push(`/courses/${id}`);
    } catch (error) {
      console.error('Error updating course:', error);
    }
  };

  const handleDeleteCourse = async () => {
    try {
      const confirmDelete = window.confirm('Are you sure you want to delete this course?');
      if (!confirmDelete) return;

      const res = await fetch(`/api/courses/${id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        router.push('/courses');
      } else {
        console.error('Error deleting course:', await res.json());
      }
    } catch (error) {
      console.error('Error deleting course:', error);
    }
  };

  // Lọc học sinh không có trong lớp
  const availableStudents = allStudents.filter(student => !selectedStudents.includes(student.id));

  // Hàm xóa học sinh khỏi lớp
  const handleRemoveStudent = (studentId: string) => {
    setSelectedStudents(prev => prev.filter(id => id !== studentId));
  };

  if (!course) return <p>Loading course details...</p>;

  return (
    <div>
      <h1>Edit Course: {course.name}</h1>
      <label>Tutor:</label>
      <select value={selectedTutor} onChange={(e) => setSelectedTutor(e.target.value)}>
        {tutors.map(tutor => (
          <option key={tutor.id} value={tutor.id}>{tutor.fullName}</option>
        ))}
      </select>

      <h2>Students in Course</h2>
      <ul>
        {course.students.map(student => (
          <li key={student.id}>
            {student.fullName} - {student.email}
            <button
              onClick={() => handleRemoveStudent(student.id)}
              style={{ color: 'red' }}>
              Remove
            </button>
          </li>
        ))}
      </ul>

      <h2>Available Students</h2>
      <ul>
        {availableStudents.map(student => (
          <li key={student.id}>
            <input
              type="checkbox"
              checked={selectedStudents.includes(student.id)}
              onChange={(e) => {
                setSelectedStudents(prev => e.target.checked
                  ? [...prev, student.id]
                  : prev.filter(id => id !== student.id));
              }}
            />
            {student.fullName} - {student.email}
          </li>
        ))}
      </ul>

      <button onClick={handleSave}>Save Changes</button>
      <button onClick={handleDeleteCourse} style={{ marginLeft: '10px', backgroundColor: 'red', color: 'white' }}>
        Delete Course
      </button>
    </div>
  );
}
