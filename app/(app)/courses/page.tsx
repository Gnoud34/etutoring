// 'use client';
//
// import { useEffect, useState } from 'react';
// import Link from 'next/link';
//
// interface Course {
//   id: string;
//   name: string;
//   description?: string;
//   tutor?: { fullName: string };
//   createdAt: string;
// }
//
// export default function CoursesPage() {
//   const [courses, setCourses] = useState<Course[]>([]);
//   const [error, setError] = useState<string | null>(null);
//
//   useEffect(() => {
//     async function fetchCourses() {
//       try {
//         const response = await fetch('/api/courses');
//         if (!response.ok) throw new Error(`Error: ${response.status}`);
//         const data = await response.json();
//         setCourses(data);
//       } catch (error) {
//         setError(error instanceof Error ? error.message : 'Failed to load courses');
//       }
//     }
//
//     fetchCourses();
//   }, []);
//
//   if (error) return <p>Error: {error}</p>;
//
//   return (
//     <div>
//       <h1>List Courses:</h1>
//       <Link href="/courses/new" style={{ fontWeight: 'bold' }} >Tạo khóa học</Link>
//       <ul>
//         {courses.map((course) => (
//           <li key={course.id}>
//             <Link href={`/courses/${course.id}`}>
//               <span style={{ fontWeight: 'bold' }}>{course.name}</span>
//             </Link>
//             {course.tutor && <p>Tutor: {course.tutor.fullName}</p>}
//             <p>Created at: {new Date(course.createdAt).toLocaleDateString()}</p>
//           </li>
//         ))}
//       </ul>
//     </div>
//   );
// }


'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";

interface Course {
    id: string;
    name: string;
    description?: string;
    tutor?: { fullName: string };
    createdAt: string;
}

export default function CoursesPage() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [filteredCourses, setFilteredCourses] = useState<Course[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [selectedTutor, setSelectedTutor] = useState<string>("all"); // 🔥 Fix: Dùng "all" thay vì ""

    useEffect(() => {
        async function fetchCourses() {
            try {
                const response = await fetch('/api/courses');
                if (!response.ok) throw new Error(`Error: ${response.status}`);
                const data = await response.json();
                setCourses(data);
                setFilteredCourses(data);
            } catch (error) {
                setError(error instanceof Error ? error.message : 'Failed to load courses');
            }
        }

        fetchCourses();
    }, []);

    useEffect(() => {
        const filtered = courses.filter(course => {
            const matchesSearch = course.name.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesTutor = selectedTutor === "all" || course.tutor?.fullName === selectedTutor; // 🔥 Fix: Dùng "all" để hiển thị tất cả
            return matchesSearch && matchesTutor;
        });
        setFilteredCourses(filtered);
    }, [searchTerm, selectedTutor, courses]);

    if (error) return <p className="text-red-500 font-bold">Error: {error}</p>;

    // 🔹 Lọc danh sách tutors chỉ chứa string, không có undefined
    const tutors: string[] = Array.from(new Set(
        courses.map(course => course.tutor?.fullName).filter(Boolean) as string[]
    ));

    return (
        <div className="max-w-4xl mx-auto p-6">
            <h1 className="text-3xl font-bold mb-4">Danh sách khóa học</h1>
            <Link href="/courses/new" className="text-blue-500 font-semibold">
                + Tạo khóa học
            </Link>

            <div className="flex gap-4 my-4">
                {/* Ô tìm kiếm */}
                <input
                    type="text"
                    placeholder="Tìm kiếm khóa học..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="border rounded-lg px-3 py-2 flex-1"
                />

                {/* Bộ lọc giảng viên */}
                <Select onValueChange={(value) => setSelectedTutor(value)} value={selectedTutor}>
                    <SelectTrigger className="border rounded-lg px-3 py-2 w-52">
                        <SelectValue placeholder="Chọn giảng viên" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Tất cả giảng viên</SelectItem> {/* 🔥 Fix: Dùng "all" thay vì "" */}
                        {tutors.map(tutor => (
                            <SelectItem key={tutor} value={tutor}>{tutor}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <ul className="space-y-4">
                {filteredCourses.map((course) => (
                    <li key={course.id} className="border p-4 rounded-lg shadow-sm hover:shadow-md transition">
                        <Link href={`/courses/${course.id}`}>
                            <h2 className="text-xl font-semibold text-blue-600 hover:underline">{course.name}</h2>
                        </Link>
                        {course.tutor && <p className="text-gray-700">Giảng viên: {course.tutor.fullName}</p>}
                        <p className="text-sm text-gray-500">Ngày tạo: {new Date(course.createdAt).toLocaleDateString()}</p>
                    </li>
                ))}
            </ul>
        </div>
    );
}



