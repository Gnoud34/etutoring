"use client";

import { useState, useEffect } from "react";
import { Search } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Student {
  gender: string | null;
  id: string;
  fullName: string | null;
  phoneNumber: string | null;
  email: string;
  address: string | null;
  avatarUrl?: string | null;
  isSelected?: boolean;
  role?: string;
}
interface Tutor {
  role: string;
  id: string;
  fullName: string | null;
}

export default function StudentsTable() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [students, setStudents] = useState<Student[]>([]);
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [selectedTutor, setSelectedTutor] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdatingTutor, setIsUpdatingTutor] = useState(false);
  const [isAllSelected, setIsAllSelected] = useState(false);

  useEffect(() => {
    async function fetchData() {
      setIsLoading(true);
      try {
        const response = await fetch("/api/users");
        if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
        const data = await response.json();
        const allUsers = data.users as (Student | Tutor)[];

        const studentUsers = allUsers.filter(
          (user): user is Student => user.role === "STUDENT"
        );
        setStudents(
          studentUsers.map((student) => ({ ...student, isSelected: false }))
        );

        const tutorUsers = allUsers.filter(
          (user): user is Tutor => user.role === "TUTOR"
        );
        setTutors(tutorUsers);
      } catch (error) {
        console.error("Failed to fetch data:", error);
        toast.error("Không thể tải danh sách người dùng.");
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  const filteredStudents = students.filter(
    (student) =>
      student.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.phoneNumber?.includes(searchTerm)
  );

  const handleSelectAll = () => {
    const newIsAllSelected = !isAllSelected;
    setIsAllSelected(newIsAllSelected);
    setStudents(
      students.map((student) => ({
        ...student,
        isSelected: newIsAllSelected,
      }))
    );
  };

  const handleIndividualSelect = (id: string) => {
    const updatedStudents = students.map((student) =>
      student.id === id
        ? { ...student, isSelected: !student.isSelected }
        : student
    );
    setStudents(updatedStudents);
    setIsAllSelected(updatedStudents.every((student) => student.isSelected));
  };

  const selectedStudents = students.filter((student) => student.isSelected);

  const handleUpdateTutor = async () => {
    if (!selectedTutor || selectedStudents.length === 0) return;
    setIsUpdatingTutor(true);

    try {
      const response = await fetch("/api/tutorstudents/edit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          tutorId: selectedTutor,
          studentIds: selectedStudents.map((s) => s.id),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to update tutor");
      }

      toast.success(data.message || "Cập nhật tutor thành công!");
      setStudents(students.map((s) => ({ ...s, isSelected: false })));
      setSelectedTutor("");
      setIsAllSelected(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Cập nhật thất bại");
    } finally {
      setIsUpdatingTutor(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <p>Đang tải danh sách sinh viên...</p>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Danh sách Sinh viên</CardTitle>
        <div className="flex flex-col sm:flex-row items-center gap-4 pt-4">
          {/* Search Input Container (Bên trái) */}
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Tìm kiếm..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 w-full"
            />
          </div>

          {/* Tutor Selection & Update Button (Bên phải - sm:ml-auto) */}
          {selectedStudents.length > 0 && (
            <div className="flex items-center gap-2 w-full sm:w-auto sm:ml-auto">
              {" "}
              {/* Đã thêm sm:ml-auto */}
              <span className="text-sm font-medium whitespace-nowrap">
                {selectedStudents.length} SV được chọn
              </span>
              <Select value={selectedTutor} onValueChange={setSelectedTutor}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Chọn tutor" />
                </SelectTrigger>
                <SelectContent>
                  {tutors.length > 0 ? (
                    tutors.map((tutor) => (
                      <SelectItem key={tutor.id} value={tutor.id}>
                        {tutor.fullName || "Không có tên"}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="no-tutors" disabled>
                      Không có tutor nào
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
              <Button
                disabled={!selectedTutor || isUpdatingTutor}
                onClick={handleUpdateTutor}
                size="sm"
              >
                {isUpdatingTutor ? "Đang cập nhật..." : "Gán Tutor"}
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {/* Thông báo khi không có sinh viên */}
        {filteredStudents.length === 0 && !isLoading && (
          <div className="text-center py-10 text-muted-foreground">
            Không tìm thấy sinh viên nào.
          </div>
        )}

        {/* Chỉ hiển thị bảng khi có dữ liệu */}
        {filteredStudents.length > 0 && (
          <div className="rounded-md border">
            <Table>
              {/* === TABLE HEADER === */}
              <TableHeader>
                <TableRow>
                  {/* Checkbox chọn tất cả */}
                  <TableHead className="w-[50px]">
                    <Checkbox
                      checked={isAllSelected}
                      onCheckedChange={handleSelectAll}
                      aria-label="Chọn tất cả"
                    />
                  </TableHead>
                  {/* Hình ảnh */}
                  <TableHead className="w-[80px]">Hình ảnh</TableHead>
                  {/* Tên */}
                  <TableHead>Tên</TableHead>
                  {/* Giới tính */}
                  <TableHead>Giới tính</TableHead>
                  {/* Số điện thoại */}
                  <TableHead>Số điện thoại</TableHead>
                  {/* Email */}
                  <TableHead>Email</TableHead>
                  {/* Địa chỉ */}
                  <TableHead>Địa chỉ</TableHead>
                </TableRow>
              </TableHeader>
              {/* === TABLE BODY === */}
              <TableBody>
                {filteredStudents.map((student) => (
                  <TableRow
                    key={student.id}
                    data-state={student.isSelected ? "selected" : ""}
                  >
                    {/* Checkbox chọn từng sinh viên */}
                    <TableCell>
                      <Checkbox
                        checked={student.isSelected}
                        onCheckedChange={() =>
                          handleIndividualSelect(student.id)
                        }
                        aria-label={`Chọn ${student.fullName || "sinh viên"}`}
                      />
                    </TableCell>
                    {/* Ảnh đại diện */}
                    <TableCell>
                      <div className="relative h-10 w-10 overflow-hidden rounded-full">
                        <Image
                          src={
                            student.avatarUrl ||
                            "https://supabase.digii.vn/storage/v1/object/public/image/default_avatar.jpeg"
                          }
                          alt={student.fullName || "Student Avatar"}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          className="object-cover"
                        />
                      </div>
                    </TableCell>
                    {/* Tên sinh viên (Link) */}
                    <TableCell className="font-medium">
                      <Link
                        href={`/students/${student.id}`}
                        className="hover:underline hover:text-blue-600"
                      >
                        {student.fullName || "Chưa cập nhật"}
                      </Link>
                    </TableCell>
                    {/* Giới tính */}
                    <TableCell>{student.gender || "N/A"}</TableCell>
                    {/* Số điện thoại */}
                    <TableCell>{student.phoneNumber || "N/A"}</TableCell>
                    {/* Email */}
                    <TableCell>{student.email}</TableCell>
                    {/* Địa chỉ */}
                    <TableCell className="max-w-[200px] truncate">
                      {student.address || "N/A"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
