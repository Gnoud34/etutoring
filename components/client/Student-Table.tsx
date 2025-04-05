"use client";

import { useState, useEffect, useTransition } from "react";
import {
  Edit,
  MoreHorizontal,
  Trash,
  Loader2,
  Search,
  Eye,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Link from "next/link";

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
    const [selectedTutor, setSelectedTutor] = useState<string>("");  // Store selected tutor ID

  const [isLoading, setIsLoading] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [isAllSelected, setIsAllSelected] = useState(false);

  useEffect(() => {
    async function fetchStudents() {
      try {
        const response = await fetch("/api/users");
        if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
        const data = await response.json();
        // Filter only students
        const studentUsers = (data.users as Student[]).filter(user => user.role === "STUDENT");
        setStudents(studentUsers.map((student: Student) => ({ ...student, isSelected: false })));
      } catch {
        toast.error("Failed to fetch students");
      } finally {
        setIsLoading(false);
      }
    }
    async function fetchTutors() {
      try {
        const response = await fetch("/api/users");
        if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
        const data = await response.json();
        // Filter only students
        const tutorUsers = (data.users as Tutor[]).filter(user => user.role === "TUTOR");
        setTutors(tutorUsers.map((tutor: Tutor) => ({ ...tutor, isSelected: false })));
      } catch {
        toast.error("Failed to fetch students");
      } finally {
        setIsLoading(false);
      }
    }
    fetchStudents();
    fetchTutors();
  }, []);

  const filteredStudents = students.filter(
    (student) =>
      student.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.phoneNumber?.includes(searchTerm)
  );

  const handleSingleDelete = async (id: string) => {
    startTransition(async () => {
      try {
        const response = await fetch(`/api/users/${id}`, {
          method: "DELETE",
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || "Failed to delete student");
        }

        // Remove the deleted student from the list
        setStudents(students.filter((student) => student.id !== id));

        toast.success("Student deleted successfully");
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Failed to delete student");
      }
    });
  };

  const handleBulkDelete = async () => {
    const selectedIds = selectedStudents.map((student) => student.id);

    // Confirm before bulk deletion
    const confirmed = window.confirm(`Are you sure you want to delete ${selectedIds.length} students?`);

    if (confirmed) {
      startTransition(async () => {
        try {
          const response = await fetch("/api/users/bulk-delete", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ userIds: selectedIds })
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || "Failed to delete students");
          }

          const result = await response.json();

          setStudents(students.filter(student => !student.isSelected));

          setIsAllSelected(false);

          toast.success(`${result.deletedCount} students deleted successfully`);
        } catch (error) {
          toast.error(error instanceof Error ? error.message : "Bulk deletion failed");
        }
      });
    }
  };

  const handleView = (id: string) => {
    router.push(`/students/${id}`);
  };

  const handleEdit = (id: string) => {
    router.push(`/students/${id}?edit=true`);
  };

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

    // Check if all students are selected
    const allSelected = updatedStudents.every((student) => student.isSelected);
    setIsAllSelected(allSelected);
  };

  const selectedStudents = students.filter((student) => student.isSelected);







  const handleUpdateTutor = async () => {
    if (!selectedTutor || selectedStudents.length === 0) return;
  
    try {
      const response = await fetch('/api/tutorstudents/edit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tutorId: selectedTutor,
          studentIds: selectedStudents.map(s => s.id),
        }),
      });
  
      const data = await response.json();
  
      if (!response.ok) {
        throw new Error(data.error || 'Failed to update tutor');
      }
  
      toast.success(data.message);
      // Reset selections
      setStudents(students.map(s => ({ ...s, isSelected: false })));
      setSelectedTutor('');
      setIsAllSelected(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Update failed');
    }
  };





  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-4">
      {selectedStudents.length > 0 && (
        <div className="flex items-center space-x-4 p-2 bg-secondary rounded-md">
          <span>{selectedStudents.length} sinh viên được chọn</span>
          <Button
            variant="destructive"
            size="sm"
            disabled={isPending}
            onClick={handleBulkDelete}
          >
            {isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              "Xóa các sinh viên đã chọn"
            )}
          </Button>
        </div>
      )}



      <select
        className="border p-2 rounded"
        value={selectedTutor || ""}
        onChange={(e) => setSelectedTutor(e.target.value)}
      >
        <option value="">Chọn tutor</option>
        {tutors.length > 0 ? (
          tutors.map((tutor) => (
            <option key={tutor.id} value={tutor.id}>
              {tutor.fullName || "Không có tên"}
            </option>
          ))
        ) : (
          <option disabled>Không có tutor nào</option>
        )}
      </select>


      <Button
        disabled={!selectedTutor || selectedStudents.length === 0}
        onClick={handleUpdateTutor}
      >
        Cập nhật tutor
      </Button>






      <div className="relative">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Tìm kiếm sinh viên..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-9 max-w-sm bg-background"
        />
      </div>
      <div className="rounded-md border bg-background shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50px]">
                <Checkbox
                  checked={isAllSelected}
                  onCheckedChange={handleSelectAll}
                />
              </TableHead>
              <TableHead className="w-[100px]">Hình ảnh</TableHead>
              <TableHead>Tên</TableHead>
              <TableHead>Giới tính</TableHead>
              <TableHead>Số điện thoại</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Địa chỉ</TableHead>
              <TableHead className="w-[100px]">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredStudents.map((student) => (
              <TableRow key={student.id}>
                <TableCell>
                  <Checkbox
                    checked={student.isSelected}
                    onCheckedChange={() => handleIndividualSelect(student.id)}
                  />
                </TableCell>
                <TableCell>
                  <div className="relative h-12 w-12 overflow-hidden rounded-md">
                    {student.avatarUrl ? (
                      <Image
                        src={student.avatarUrl}
                        alt={student.fullName || "Student Avatar"}
                        width={50}
                        height={50}
                        className="object-cover rounded-md"
                      />
                    ) : (
                      <Image
                        src="https://supabase.digii.vn/storage/v1/object/public/image/default_avatar.jpeg"
                        alt="Default Avatar"
                        width={50}
                        height={50}
                        className="object-cover rounded-md"
                      />
                    )}
                  </div>
                </TableCell>

                <TableCell className="font-medium">
                  <Link
                    href={`/students/${student.id}`}
                    className="hover:underline"
                  >
                    {student.fullName}
                  </Link>
                </TableCell>
                <TableCell>{student.gender}</TableCell>
                <TableCell>{student.phoneNumber || "N/A"}</TableCell>
                <TableCell>{student.email}</TableCell>
                <TableCell>{student.address || "N/A"}</TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        className="h-8 w-8 p-0"
                        disabled={isPending}
                      >
                        {isPending ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <MoreHorizontal className="h-4 w-4" />
                        )}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleView(student.id)}>
                        <Eye className="mr-2 h-4 w-4" />
                        Xem chi tiết
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleEdit(student.id)}>
                        <Edit className="mr-2 h-4 w-4" />
                        Chỉnh sửa
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => handleSingleDelete(student.id)}
                        disabled={isPending}
                      >
                        <Trash className="mr-2 h-4 w-4" />
                        Xóa
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}