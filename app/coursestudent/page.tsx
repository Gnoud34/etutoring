'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface CourseStudent {
  id: string;
  student: { fullName: string; email: string };
  course: { name: string };
}

export default function CourseStudentList() {
  const [data, setData] = useState<CourseStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function fetchData() {
      const res = await fetch('/api/coursestudent');
      const result = await res.json();
      setData(result);
      setLoading(false);
    }

    fetchData();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure?')) return;
    await fetch(`/api/coursestudent/${id}`, { method: 'DELETE' });
    setData(data.filter((item) => item.id !== id));
  };

  if (loading) return <p>Loading...</p>;

  
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Course Student List</h1>
      <table className="w-full border-collapse border border-gray-200">
        <thead>
          <tr className="bg-gray-100">
            <th className="border p-2">Student</th>
            <th className="border p-2">Course</th>
            <th className="border p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item) => (
            <tr key={item.id} className="border">
              <td className="p-2">{item.student.fullName} ({item.student.email})</td>
              <td className="p-2">{item.course.name}</td>
              <td className="p-2">
                <button onClick={() => router.push(`/coursestudent/${item.id}`)} className="bg-blue-500 text-white px-3 py-1 rounded mr-2">
                  View
                </button>
                <button onClick={() => handleDelete(item.id)} className="bg-red-500 text-white px-3 py-1 rounded">
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

}