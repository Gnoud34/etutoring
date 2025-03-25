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
  id: string;
  fullName: string | null;
  phoneNumber: string | null;
  email: string;
  address: string | null;
  avatarUrl?: string | null;
}

export default function StudentsTable() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    async function fetchStudents() {
      try {
        const response = await fetch("/api/students");
        if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
        const data = await response.json();
        setStudents(data);
      } catch (error) {
        toast.error("Failed to fetch students");
      } finally {
        setIsLoading(false);
      }
    }
    fetchStudents();
  }, []);

  const filteredStudents = students.filter(
    (student) =>
      student.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.phoneNumber?.includes(searchTerm)
  );

  const handleDelete = async (id: string) => {
    startTransition(async () => {
      try {
        const response = await fetch(`/api/students/${id}`, {
          method: "DELETE",
        });
        if (!response.ok) throw new Error("Failed to delete student");
        setStudents(students.filter((student) => student.id !== id));
        toast.success("Student deleted successfully");
      } catch {
        toast.error("Failed to delete student");
      }
    });
  };

  const handleView = (id: string) => {
    router.push(`/students/${id}`);
  };

  const handleEdit = (id: string) => {
    router.push(`/students/${id}?edit=true`);
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-4">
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
                <Checkbox />
              </TableHead>
              <TableHead className="w-[100px]">Hình ảnh</TableHead>
              <TableHead>Tên</TableHead>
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
                  <Checkbox />
                </TableCell>
                <TableCell>
                  <div className="relative h-12 w-12 overflow-hidden rounded-md">
                    {student.avatarUrl ? (
                      <Image
                        src={student.avatarUrl}
                        alt={student.fullName}
                        width={48} // Đặt kích thước cố định để tránh lỗi layout
                        height={48}
                        className="object-cover rounded-md"
                      />
                    ) : (
                      <Image
                        src="/default-avatar.png"
                        alt="Default Avatar"
                        width={48}
                        height={48}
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
                        onClick={() => handleDelete(student.id)}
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
