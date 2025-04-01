// 'use client'

// import { useState, useEffect } from "react";
// import { useParams, useRouter } from "next/navigation";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Skeleton } from "@/components/ui/skeleton";
// import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
// import { ArrowLeft } from "lucide-react";

// interface Student {
//   fullName: string;
//   gender: string | null;
//   dateOfBirth: string | null;
//   phoneNumber: string | null;
//   address: string | null;
//   avatar?: string | null;
// }

// export default function StudentDetailPage() {
//   const { id } = useParams();
//   const router = useRouter();
//   const [student, setStudent] = useState<Student | null>(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     async function fetchStudent() {
//       if (!id) return;

//       try {
//         const response = await fetch(`/api/students/${id}`);
//         if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
//         const data = await response.json();
//         setStudent(data);
//       } catch (error) {
//         console.error("Failed to load student info", error);
//       } finally {
//         setLoading(false);
//       }
//     }

//     fetchStudent();
//   }, [id]);

//   if (loading) {
//     return (
//       <div className="flex justify-center items-center min-h-screen">
//         <Skeleton className="w-96 h-96 rounded-lg" />
//       </div>
//     );
//   }

//   if (!student) {
//     return <div className="text-center text-red-500">Student not found</div>;
//   }

//   return (
//     <div className="flex flex-col items-center min-h-screen py-10 bg-gray-100 dark:bg-gray-900">
//       <Button
//         variant="outline"
//         onClick={() => router.back()}
//         className="absolute top-6 left-6 flex items-center gap-2"
//       >
//         <ArrowLeft size={20} /> Quay lại
//       </Button>

//       <Card className="w-full max-w-md bg-white dark:bg-gray-800 shadow-lg rounded-lg">
//         <CardHeader className="flex flex-col items-center">
//           <Avatar className="w-24 h-24">
//             <AvatarImage
//               src={student.avatar || "/default-avatar.png"}
//               alt={student.fullName}
//             />
//             <AvatarFallback>{student.fullName.charAt(0)}</AvatarFallback>
//           </Avatar>
//           <CardTitle className="text-xl mt-4">{student.fullName}</CardTitle>
//         </CardHeader>
//         <CardContent className="space-y-4">
//           <p className="text-gray-600 dark:text-gray-300">
//             <strong>Giới tính:</strong> {student.gender || "Không có"}
//           </p>
//           <p className="text-gray-600 dark:text-gray-300">
//             <strong>Ngày sinh:</strong> {student.dateOfBirth || "Không có"}
//           </p>
//           <p className="text-gray-600 dark:text-gray-300">
//             <strong>Số điện thoại:</strong> {student.phoneNumber || "Không có"}
//           </p>
//           <p className="text-gray-600 dark:text-gray-300">
//             <strong>Địa chỉ:</strong> {student.address || "Không có"}
//           </p>
//         </CardContent>
//       </Card>
//     </div>
//   );
// }


'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Calendar } from '@/components/ui/calendar';

interface Student {
  fullName: string;
  email: string;
  gender: string | null;
  dateOfBirth: string | null;
  phoneNumber: string | null;
  address: string | null;
  avatarUrl: string | null;
}

export default function StudentDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStudent() {
      if (!id) return;
      try {
        const response = await fetch(`/api/students/${id}`);
        if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
        const data = await response.json();
        setStudent(data);
      } catch (error) {
        console.error('Failed to load student info', error);
      } finally {
        setLoading(false);
      }
    }
    fetchStudent();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Skeleton className="w-96 h-96 rounded-lg" />
      </div>
    );
  }

  if (!student) {
    return <div className="text-center text-red-500">Student not found</div>;
  }

  return (
    <div className="flex flex-col min-h-screen p-6 bg-gray-100 dark:bg-gray-900">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Phần 1: Thông tin học sinh */}
        <Card className="bg-white dark:bg-gray-800 shadow-lg">
          <CardHeader className="flex flex-col items-center">
            <Avatar className="w-24 h-24">
              <AvatarImage src={student.avatarUrl || '/default-avatar.png'} alt={student.fullName} />
              <AvatarFallback>{student.fullName.charAt(0)}</AvatarFallback>
            </Avatar>
            <CardTitle className="text-xl mt-4">{student.fullName}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-gray-600 dark:text-gray-300">
            <p><strong>Email:</strong> {student.email || 'Không có'}</p>
            <p><strong>Giới tính:</strong> {student.gender || 'Không có'}</p>
            <p><strong>Ngày sinh:</strong> {student.dateOfBirth || 'Không có'}</p>
            <p><strong>Số điện thoại:</strong> {student.phoneNumber || 'Không có'}</p>
            <p><strong>Địa chỉ:</strong> {student.address || 'Không có'}</p>
          </CardContent>
        </Card>

        {/* Phần 2: Dashboard nhỏ */}
        <Card className="bg-white dark:bg-gray-800 shadow-lg">
          <CardHeader>
            <CardTitle>Dashboard</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 dark:text-gray-300">Thông tin tổng quan về học sinh sẽ được hiển thị ở đây.</p>
          </CardContent>
        </Card>
      </div>

      {/* Phần 3: Lịch học */}
      <div className="mt-6">
        <Card className="bg-white dark:bg-gray-800 shadow-lg">
          <CardHeader>
            <CardTitle>Lịch học</CardTitle>
          </CardHeader>
          <CardContent>
            <Calendar className="border rounded-lg p-4" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
