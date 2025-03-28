// /* eslint-disable @typescript-eslint/no-unused-vars */
// 'use client';
//
// import { useEffect, useState } from 'react';
// import { useParams } from 'next/navigation';
// import { useRouter } from "next/navigation";
//
// interface Student {
//   student: { id: string; fullName: string; email: string };
// }
//
// interface Schedule {
//   id: string;
//   date: string;
//   topic: string;
// }
//
// interface Course {
//   id: string;
//   name: string;
//   description?: string;
//   tutor?: { fullName: string; email: string };
//   createdAt: string;
//   students: Student[];
//   schedules: Schedule[];
// }
//
// export default function CourseDetailPage({ params }: { params: { id: string } }) {
//   const { id } = useParams();
//   const [course, setCourse] = useState<Course | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const router = useRouter();
//
//
//
//   useEffect(() => {
//     async function fetchCourse() {
//       try {
//         const response = await fetch(`/api/courses/${id}`);
//         if (!response.ok) throw new Error(`Error: ${response.status}`);
//         const data = await response.json();
//         setCourse(data);
//       } catch (error) {
//         setError(error instanceof Error ? error.message : 'Failed to load course details');
//       } finally {
//         setLoading(false);
//       }
//     }
//
//     if (id) fetchCourse();
//   }, [id]);
//
// const handleDelete = async () => {
//     try {
//       const confirmDelete = window.confirm('Are you sure you want to delete this course?');
//       if (!confirmDelete) return; // Nếu người dùng không xác nhận xóa, hủy bỏ hành động
//
//       const res = await fetch(`/api/courses/${id}`, {
//         method: 'DELETE',
//       });
//
//       const data = await res.json();
//       if (res.ok) {
//         // Sau khi xóa thành công, chuyển hướng người dùng về trang danh sách khóa học
//         router.push("/courses");
//       } else {
//         console.error('Error deleting course:', data);
//       }
//     } catch (error) {
//       console.error('Error deleting course:', error);
//     }
//   };
//
//   if (loading) return <p>Loading course details...</p>;
//   if (error) return <p>Error: {error}</p>;
//   if (!course) return <p>Course not found</p>;
//
//   return (
//     <div>
//       <h1>{course.name}</h1>
//       <p><strong>Des:</strong> {course.description || "Không có mô tả"}</p>
//       <p><strong>Created at:</strong> {new Date(course.createdAt).toLocaleDateString()}</p>
//
//       {course.tutor && (
//         <p>
//           <strong>Tutor:</strong> {course.tutor.fullName} ({course.tutor.email})
//         </p>
//       )}
//
//       <h2>Student list:</h2>
//       {course.students.length > 0 ? (
//         <ul>
//           {course.students.map(({ student }) => (
//             <li key={student.id}>
//               {student.fullName} - {student.email}
//             </li>
//           ))}
//         </ul>
//       ) : (
//         <p>Blank.</p>
//       )}
//
//       <h2>Schedule:</h2>
//       {course.schedules.length > 0 ? (
//         <ul>
//           {course.schedules.map((schedule) => (
//             <li key={schedule.id}>
//               {schedule.topic} - {new Date(schedule.date).toLocaleDateString()}
//             </li>
//           ))}
//         </ul>
//       ) : (
//         <p>Blank.</p>
//       )}
//
//       <button onClick={handleDelete}>
//         Xóa khóa học
//
//       </button>
//
//     </div>
//   );
// }


'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog";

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

export default function CourseDetailPage() {
  const { id } = useParams();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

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

  const handleDelete = async () => {
    try {
      const res = await fetch(`/api/courses/${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (res.ok) {
        router.push("/courses");
      } else {
        console.error('Error deleting course:', data);
      }
    } catch (error) {
      console.error('Error deleting course:', error);
    }
  };

  if (loading) return <p>Loading course details...</p>;
  if (error) return <p className="text-red-500">Error: {error}</p>;
  if (!course) return <p>Course not found</p>;

  return (
      <div className="max-w-3xl mx-auto mt-10">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-bold">{course.name}</CardTitle>
            <p className="text-gray-500">{course.description || "Không có mô tả"}</p>
          </CardHeader>
          <CardContent>
            <p><strong>Created at:</strong> {new Date(course.createdAt).toLocaleDateString()}</p>
            {course.tutor && (
                <p><strong>Tutor:</strong> {course.tutor.fullName} ({course.tutor.email})</p>
            )}
            <Separator className="my-4" />
            <h2 className="text-lg font-semibold">Student List:</h2>
            {course.students.length > 0 ? (
                <ul className="list-disc ml-5">
                  {course.students.map(({ student }) => (
                      <li key={student.id}>{student.fullName} - {student.email}</li>
                  ))}
                </ul>
            ) : (
                <p className="text-gray-500">No students enrolled.</p>
            )}
            <Separator className="my-4" />
            <h2 className="text-lg font-semibold">Schedule:</h2>
            {course.schedules.length > 0 ? (
                <ul className="list-disc ml-5">
                  {course.schedules.map((schedule) => (
                      <li key={schedule.id}>{schedule.topic} - {new Date(schedule.date).toLocaleDateString()}</li>
                  ))}
                </ul>
            ) : (
                <p className="text-gray-500">No schedule available.</p>
            )}
            <Separator className="my-4" />
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">Delete Course</Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>Are you sure?</AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete}>Yes, Delete</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardContent>
        </Card>
      </div>
  );
}
