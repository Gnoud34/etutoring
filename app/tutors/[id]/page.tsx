// 'use client'

// import { useParams } from "next/navigation";
// import { useEffect, useState } from "react";
// import Image from "next/image";


// interface Student {
//     id: string;
//     fullName: string;
//     email: string;
// }

// interface Tutor {
//     fullName: string;
//     gender: string | null;
//     dateOfBirth: string | null;
//     phoneNumber: string | null;
//     address: string | null;
//     email : string;
//     avatarUrl: string | null;
//     students: Student[];
// }

// export default function TutorDetailPage(){
//     const {id} = useParams();
//     const [tutor, setTutor] = useState<Tutor | null> (null);

//     useEffect(() => {
//         async function fetchTutor(){
//             if (!id) return;

//             try {
//                 const response = await fetch(`/api/tutors/${id}`);
//                 if (!response.ok) throw new Error(`HTTP error: ${response.status}`)
//                 const data = await response.json();
//                 setTutor(data);
//             } catch(error){
//                 console.error("failed to load tutor info" , error );
//             }
//         }
//         fetchTutor();
//     }, [id]);


//     if (!tutor) return <div>Loading tutor info...</div>;

//     return (
//         <div>
//           <h1>Tutor Info</h1>
//           <p>{tutor.avatarUrl && tutor.avatarUrl.startsWith("http") ? (
//                             <Image
//                                 src={tutor.avatarUrl}
//                                 alt="Tutor avatar"
//                                 width={50}
//                                 height={50}
                                
//                             />
//                         ) : (
//                             <Image
//                                 src="/faceSample.png"
//                                 alt="Default avatar"
//                                 width={50}
//                                 height={50}
                                
//                             />
//                         )}       
//             </p>
//           <h2>{tutor.fullName}</h2>
//           <p>Gender: {tutor.gender}</p>
//           <p>Date of Birth: {tutor.dateOfBirth}</p>
//           <p>Phone: {tutor.phoneNumber}</p>
//           <p>Email: {tutor.email}</p>
//           <p>Address: {tutor.address}</p>

        
//           <h2>Students</h2>
//             {tutor.students.length > 0 ? (
//                 <ul className="mt-2">
//                     {tutor.students.map((student) => (
//                         <li key={student.id}>
//                             <p><strong>{student.fullName}</strong></p>
//                             <p>Email: {student.email}</p>
//                         </li>
//                     ))}
//                 </ul>
//             ) : (
//                 <p>No students assigned to this tutor.</p>
//             )}

//          </div>

        

//       );
// }

'use client'

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

// ... (Interfaces Student, Tutor không đổi) ...
interface Student {
  id: string;
  studentId: string;
  fullName: string;
  email: string;
}

interface Tutor {
  id: string;
  fullName: string;
  gender: string | null;
  dateOfBirth: string | null;
  phoneNumber: string | null;
  address: string | null;
  email : string;
  avatarUrl: string | null;
  students: Student[];
}

export default function TutorDetailPage() {
  const { id } = useParams();
  const tutorId = Array.isArray(id) ? id[0] : id;
  const [tutor, setTutor] = useState<Tutor | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ... (useEffect, Loading/Error states không đổi) ...
   useEffect(() => {
    async function fetchTutor() {
      if (!tutorId) {
          setIsLoading(false);
          setError("Tutor ID is missing.");
          return;
      };

      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(`/api/tutors/${tutorId}`);
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || `HTTP error: ${response.status}`);
        }
        const data: Tutor = await response.json();
        setTutor(data);
      } catch (error) {
        console.error("Failed to load tutor info", error);
        setError(error instanceof Error ? error.message : "An unknown error occurred.");
      } finally {
        setIsLoading(false);
      }
    }

    fetchTutor();
  }, [tutorId]);

  if (isLoading) return <div className="container mx-auto p-4">Loading tutor info...</div>;
  if (error) return <div className="container mx-auto p-4 text-red-600">Error: {error}</div>;
  if (!tutor) return <div className="container mx-auto p-4">Tutor not found.</div>;


  const getInitials = (name: string | null | undefined) => {
      if (!name) return "?";
      const names = name.split(' ');
      if (names.length === 1) return names[0][0]?.toUpperCase() || "?";
      return (names[0][0]?.toUpperCase() || "") + (names[names.length - 1][0]?.toUpperCase() || "");
  };

  const formattedDateOfBirth = tutor.dateOfBirth
    ? new Date(tutor.dateOfBirth).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    : null; // Trả về null nếu không có ngày sinh

    // Hàm hiển thị giá trị hoặc fallback text
    const renderDetail = (value: string | null | undefined, fallback = "-") => {
        return value || <span className="italic text-muted-foreground">{fallback}</span>;
    };


  return (
    <div className="container mx-auto p-4 lg:p-6 space-y-6">
      {/* --- Phần Card Thông tin Gia sư - ĐÃ SỬA --- */}
      <Card className="overflow-hidden">
        <CardHeader className="bg-muted/40 p-4 lg:p-6">
            {/* Sử dụng flex-col trên màn hình nhỏ và flex-row trên màn hình lớn hơn */}
            <div className="flex flex-col sm:flex-row items-start gap-4 lg:gap-6">
                {/* Nhóm Trái: Avatar + Tên/Email */}
                <div className="flex items-start gap-4 flex-grow"> {/* Cho phép nhóm này chiếm không gian */}
                    <Avatar className="h-20 w-20 lg:h-24 lg:w-24 border flex-shrink-0">
                        <AvatarImage src={tutor.avatarUrl ?? undefined} alt={tutor.fullName} />
                        <AvatarFallback>{getInitials(tutor.fullName)}</AvatarFallback>
                    </Avatar>
                    <div className="grid gap-1 mt-1"> {/* Căn chỉnh Tên/Email với Avatar */}
                        <CardTitle className="text-2xl lg:text-3xl">{tutor.fullName}</CardTitle>
                        <CardDescription>{tutor.email}</CardDescription>
                    </div>
                </div>

                {/* Nhóm Phải: Thông tin chi tiết (Điện thoại, Giới tính, Ngày sinh) */}
                {/* Căn phải trên màn hình lớn, chiếm full width và căn giữa trái/phải trên màn hình nhỏ */}
                <div className="text-sm w-full sm:w-auto sm:text-right mt-2 sm:mt-1 flex-shrink-0">
                     <dl className="space-y-1">
                         {/* Dùng flex justify-between trên mọi kích thước để label/value cùng dòng */}
                         <div className="flex justify-between sm:justify-end items-center gap-2">
                             <dt className="text-muted-foreground">Điện thoại:</dt>
                             <dd className="font-medium">{renderDetail(tutor.phoneNumber)}</dd>
                         </div>
                         <div className="flex justify-between sm:justify-end items-center gap-2">
                             <dt className="text-muted-foreground">Giới tính:</dt>
                             <dd className="font-medium">{renderDetail(tutor.gender)}</dd>
                         </div>
                         <div className="flex justify-between sm:justify-end items-center gap-2">
                             <dt className="text-muted-foreground">Ngày sinh:</dt>
                             <dd className="font-medium">{renderDetail(formattedDateOfBirth)}</dd>
                         </div>
                     </dl>
                 </div>
            </div>
        </CardHeader>

        {/* Giữ lại CardContent chỉ để hiển thị Địa chỉ (nếu có) */}
        {tutor.address && (
            <CardContent className="p-4 lg:p-6 pt-4 text-sm border-t"> {/* Thêm border-t để phân tách */}
                <div >
                    <dt className="text-muted-foreground">Địa chỉ</dt>
                    <dd className="font-medium mt-0.5">{renderDetail(tutor.address)}</dd>
                </div>
            </CardContent>
        )}
      </Card>
      {/* --- Kết thúc Phần Thông tin Gia sư --- */}

      {/* --- Phần Danh sách Sinh viên (giữ nguyên) --- */}
      <Card>
        <CardHeader>
          <CardTitle>Danh sách Sinh viên được phân công</CardTitle>
           <CardDescription>Tổng số: {tutor.students.length} sinh viên</CardDescription>
        </CardHeader>
        <CardContent>
          {tutor.students.length > 0 ? (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Họ và Tên</TableHead>
                    <TableHead>Email</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tutor.students.map((student) => (
                    <TableRow key={student.id}>
                      <TableCell className="font-medium">{student.fullName}</TableCell>
                      <TableCell>{student.email}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground italic">Chưa có sinh viên nào được phân công cho gia sư này.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}