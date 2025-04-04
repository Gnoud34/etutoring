'use client'

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { ArrowLeft, CalendarDays } from "lucide-react"; // Thêm icon nếu muốn

// Interface Student cập nhật để khớp API và bao gồm email, id
interface Student {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string | null; // Đổi tên từ avatar -> avatarUrl
  gender: string | null;
  dateOfBirth: string | null; // API trả về dạng string 'YYYY-MM-DD'
  phoneNumber: string | null;
  address: string | null;
  schedules: Schedule[];
}

interface Schedule {
  id: string;
  startTime: string;
  endTime: string;
  attendance: boolean | null;
  note: string | null;
  tutorName: string ;
}

export default function StudentDetailPage() {
  const { id } = useParams();
  const studentId = Array.isArray(id) ? id[0] : id; // Đảm bảo id là string
  const router = useRouter();
  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null); // Thêm state lỗi

  useEffect(() => {
    async function fetchStudent() {
      if (!studentId) {
        setError("Student ID is missing.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        // Sử dụng API route /api/students/[id] thay vì /api/users/[id]
        const response = await fetch(`/api/students/${studentId}`);
        if (!response.ok) {
           const errorData = await response.json();
           throw new Error(errorData.error || `HTTP error: ${response.status}`);
        }
        const data: Student = await response.json();
        setStudent(data);
      } catch (err) {
        console.error("Failed to load student info", err);
         setError(err instanceof Error ? err.message : "An unknown error occurred while fetching student data.");
      } finally {
        setLoading(false);
      }
    }

    fetchStudent();
  }, [studentId]);

  // Hàm lấy chữ cái đầu cho Avatar Fallback
  const getInitials = (name: string | null | undefined) => {
      if (!name) return "?";
      const names = name.split(' ');
      if (names.length === 1) return names[0][0]?.toUpperCase() || "?";
      return (names[0][0]?.toUpperCase() || "") + (names[names.length - 1][0]?.toUpperCase() || "");
  };

   // Định dạng lại ngày sinh nếu có
  const formattedDateOfBirth = student?.dateOfBirth
    ? new Date(student.dateOfBirth).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    : null; // Trả về null nếu không có

   // Hàm hiển thị giá trị hoặc fallback text
    const renderDetail = (value: string | null | undefined, fallback = "-") => {
        return value || <span className="italic text-muted-foreground">{fallback}</span>;
    };


  // --- Loading State ---
  if (loading) {
    return (
         <div className="container mx-auto p-4 lg:p-6 space-y-6">
            {/* Skeleton for Back Button */}
            <Skeleton className="h-10 w-28 mb-4" />
            {/* Skeleton for Main Info Card */}
            <Card className="overflow-hidden">
                <CardHeader className="bg-muted/40 p-4 lg:p-6">
                    <div className="flex flex-col sm:flex-row items-start gap-4 lg:gap-6">
                        {/* Left Group Skeleton */}
                        <div className="flex items-start gap-4 flex-grow">
                            <Skeleton className="h-20 w-20 lg:h-24 lg:w-24 rounded-full flex-shrink-0" />
                            <div className="space-y-2 mt-1 flex-grow">
                                <Skeleton className="h-7 w-3/4 lg:h-8" /> {/* Name */}
                                <Skeleton className="h-4 w-full lg:w-5/6" /> {/* Email */}
                            </div>
                        </div>
                        {/* Right Group Skeleton */}
                        <div className="text-sm w-full sm:w-auto space-y-1.5 mt-2 sm:mt-1 flex-shrink-0">
                            <Skeleton className="h-4 w-36 sm:w-40" /> {/* Phone */}
                            <Skeleton className="h-4 w-28 sm:w-32" /> {/* Gender */}
                            <Skeleton className="h-4 w-32 sm:w-36" /> {/* DOB */}
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-4 lg:p-6 pt-4 text-sm border-t">
                    <Skeleton className="h-4 w-16 mb-1" /> {/* Address Label */}
                    <Skeleton className="h-4 w-full" /> {/* Address Value */}
                </CardContent>
            </Card>
            {/* Skeleton for Timetable Card */}
            <Card>
                <CardHeader>
                    <Skeleton className="h-6 w-40" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-10 w-full" />
                </CardContent>
            </Card>
        </div>
    );
  }

  // --- Error State ---
  if (error) {
     return (
        <div className="container mx-auto p-4 text-center text-red-600">
             <Button
                variant="outline"
                onClick={() => router.back()}
                className="absolute top-6 left-6 flex items-center gap-2"
              >
                <ArrowLeft size={20} /> Quay lại
              </Button>
             <p className="mt-20">Lỗi: {error}</p>
        </div>
     );
   }

  // --- Not Found State ---
  if (!student) {
    return (
        <div className="container mx-auto p-4 text-center">
            <p className="mt-20">Không tìm thấy thông tin sinh viên.</p>
        </div>
    );
  }

  // --- Main Content ---
  return (
    <div className="container mx-auto p-4 lg:p-6 space-y-6">
      {/* Card thông tin chính */}
      <Card className="overflow-hidden">
        <CardHeader className="bg-muted/40 p-4 lg:p-6">
             <div className="flex flex-col sm:flex-row items-start gap-4 lg:gap-6">
                 {/* Nhóm Trái: Avatar + Tên/Email */}
                <div className="flex items-start gap-4 flex-grow">
                    <Avatar className="h-20 w-20 lg:h-24 lg:w-24 border flex-shrink-0">
                        <AvatarImage src={student.avatarUrl ?? undefined} alt={student.fullName} />
                        {/* Sử dụng hàm getInitials */}
                        <AvatarFallback>{getInitials(student.fullName)}</AvatarFallback>
                    </Avatar>
                    <div className="grid gap-1 mt-1">
                        <CardTitle className="text-2xl lg:text-3xl">{student.fullName}</CardTitle>
                        {/* Hiển thị Email trong CardDescription */}
                        <CardDescription>{student.email}</CardDescription>
                    </div>
                </div>

                 {/* Nhóm Phải: Thông tin chi tiết */}
                 <div className="text-sm w-full sm:w-auto sm:text-right mt-2 sm:mt-1 flex-shrink-0">
                     <dl className="space-y-1">
                         <div className="flex justify-between sm:justify-end items-center gap-2">
                             <dt className="text-muted-foreground">Điện thoại:</dt>
                             <dd className="font-medium">{renderDetail(student.phoneNumber)}</dd>
                         </div>
                         <div className="flex justify-between sm:justify-end items-center gap-2">
                             <dt className="text-muted-foreground">Giới tính:</dt>
                             <dd className="font-medium">{renderDetail(student.gender)}</dd>
                         </div>
                         <div className="flex justify-between sm:justify-end items-center gap-2">
                             <dt className="text-muted-foreground">Ngày sinh:</dt>
                             <dd className="font-medium">{renderDetail(formattedDateOfBirth)}</dd>
                         </div>
                     </dl>
                 </div>
            </div>
        </CardHeader>

        {/* Hiển thị địa chỉ nếu có */}
        {student.address && (
            <CardContent className="p-4 lg:p-6 pt-4 text-sm border-t">
                <div>
                    <dt className="text-muted-foreground">Địa chỉ</dt>
                    <dd className="font-medium mt-0.5">{renderDetail(student.address)}</dd>
                </div>
            </CardContent>
        )}
      </Card>

      {/* Card Placeholder cho Thời khóa biểu */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <CalendarDays className="h-5 w-5 text-muted-foreground" />
            Thời khóa biểu
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Thời khóa biểu của sinh viên sẽ được hiển thị ở đây trong tương lai.
          </p>
          {student.schedules.length > 0 ? (
        <ul>
          {student.schedules.map((schedule) => (
            <li key={schedule.id}>
              <p><strong>Tutor:</strong> {schedule.tutorName}</p> {/* Hiển thị tên tutor */}
              {new Date(schedule.startTime).toLocaleString()} - {new Date(schedule.endTime).toLocaleString()}
              <p><strong>Attendance:</strong> {schedule.attendance ? "Yes" : "No"}</p>
              <p><strong>Note:</strong> {schedule.note || "No notes"}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p>No schedules found for this student.</p>
      )}
        </CardContent>
      </Card>
    </div>
  );
}