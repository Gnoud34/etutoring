'use client';

import { useState, useEffect } from 'react';

interface CourseStudent {
  id: string;
  student: { fullName: string; email: string };
  course: { name: string };
}

export default function CourseStudentList() {
  const [data, setData] = useState<CourseStudent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      const res = await fetch('/api/coursestudent');
      const result = await res.json();
      setData(result);
      setLoading(false);
    }

    fetchData();
  }, []);



  if (loading) return <p>Loading...</p>;

  
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Course Student List</h1>
      <table className="w-full border-collapse border border-gray-200">
        <thead>
          <tr className="bg-gray-100">
            <th className="border p-2">Student</th>
            <th className="border p-2">Course</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item) => (
            <tr key={item.id} className="border">
              <td className="p-2">{item.student.fullName} ({item.student.email})</td>
              <td className="p-2">{item.course.name}</td>
              <td className="p-2">

              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

}