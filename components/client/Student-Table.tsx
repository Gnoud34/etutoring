"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Search, Loader2, AlertTriangle } from "lucide-react";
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
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";

interface TutorInfo {
  id: string;
  fullName: string | null;
  avatarUrl?: string | null;
  email?: string;
}

interface StudentWithTutors {
  id: string;
  fullName: string | null;
  gender: string | null;
  dateOfBirth?: string | Date | null;
  phoneNumber: string | null;
  email: string;
  address: string | null;
  createdAt?: string | Date;
  avatarUrl?: string | null;
  tutors: TutorInfo[];
  isSelected?: boolean;
  role?: string;
}

export default function StudentsTable() {
  const [searchTerm, setSearchTerm] = useState("");
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdatingTutor, setIsUpdatingTutor] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedStudentIds, setSelectedStudentIds] = useState<Set<string>>(
    new Set()
  );
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);

  useEffect(() => {
    async function fetchData() {
      setIsLoading(true);
      setError(null);
      try {
        const studentsRes = await fetch("/api/students");

        if (!studentsRes.ok) {
          const errData = await studentsRes.json().catch(() => ({}));
          throw new Error(
            errData.message ||
            `Failed to fetch students (${studentsRes.status})`
          );
        }
        const studentsData = await studentsRes.json();
        if (!studentsData.success || !Array.isArray(studentsData.data)) {
          throw new Error(
            studentsData.message || "Invalid student data format"
          );
        }

        const fetchedStudents: StudentWithTutors[] = studentsData.data.map(
          (student: StudentWithTutors) => ({ ...student, isSelected: false })
        );
        setStudents(fetchedStudents);

        const uniqueTutors = new Map<string, TutorForSelect>();
        fetchedStudents.forEach((student) => {
          student.tutors?.forEach((tutor) => {
            if (tutor && tutor.id && !uniqueTutors.has(tutor.id)) {
              uniqueTutors.set(tutor.id, {
                id: tutor.id,
                fullName: tutor.fullName,
              });
            }
          });
        });
        setTutors(
          Array.from(uniqueTutors.values()).sort((a, b) =>
            (a.fullName || "").localeCompare(b.fullName || "")
          )
        );
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Failed to load student data.";
        console.error("Failed to fetch table data:", err);
        setError(message);
        setStudents([]);
        setTutors([]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchStudents();
  }, []);

  const filteredStudents = useMemo(
    () =>
      students.filter(
        (student) =>
          student.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          student.phoneNumber?.includes(searchTerm)
      ),
    [students, searchTerm]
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
                        src={student.avatarUrl || DEFAULT_AVATAR}
                        alt={student.fullName || "Student Avatar"}
                        fill
                        sizes="40px"
                        className="rounded-md object-cover border"
                      />
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">
                    <Link
                      href={`/students/${student.id}`}
                      className="hover:underline text-primary font-bold"
                    >
                      {student.fullName || "N/A"}
                    </Link>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    {student.gender || "N/A"}
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {student.dateOfBirth
                      ? typeof student.dateOfBirth === "string"
                        ? student.dateOfBirth
                        : student.dateOfBirth.toLocaleDateString()
                      : "N/A"}
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <a
                      href={`tel:${student.phoneNumber}`}
                      className="hover:underline text-primary"
                    >
                      {student.phoneNumber || "N/A"}
                    </a>
                  </TableCell>
                  <TableCell>
                    <a
                      href={`mailto:${student.email}`}
                      className="hover:underline text-primary"
                    >
                      {student.email}
                    </a>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    {student.address || "N/A"}
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    {student.tutors && student.tutors.length > 0 ? (
                      <div className="flex items-center space-x-2">
                        <HoverCard openDelay={200} closeDelay={100}>
                          <HoverCardTrigger asChild>
                            <span className="flex items-center gap-1.5 cursor-default">
                              <div className="relative h-6 w-6 shrink-0">
                                <Image
                                  src={
                                    student.tutors[0].avatarUrl ||
                                    DEFAULT_AVATAR
                                  }
                                  alt={student.tutors[0].fullName || "Tutor"}
                                  fill
                                  sizes="24px"
                                  className="rounded-md object-cover border"
                                />
                              </div>
                              <span className="text-xs truncate max-w-[100px]">
                                {student.tutors[0].fullName || "N/A"}
                              </span>
                              {student.tutors.length > 1 && (
                                <span className="text-xs text-muted-foreground">
                                  +{student.tutors.length - 1} more
                                </span>
                              )}
                            </span>
                          </HoverCardTrigger>
                          <HoverCardContent
                            className="w-auto p-3"
                            side="top"
                            align="start"
                          >
                            <div className="text-sm font-medium mb-2">
                              Assigned Tutors:
                            </div>
                            <div className="space-y-2 max-h-40 overflow-y-auto">
                              {student.tutors.map((tutor) => (
                                <div
                                  key={tutor.id}
                                  className="flex items-center gap-2 text-xs"
                                >
                                  <div className="relative h-8 w-8 shrink-0">
                                    <Image
                                      src={tutor.avatarUrl || DEFAULT_AVATAR}
                                      alt={tutor.fullName || "Tutor"}
                                      fill
                                      sizes="32px"
                                      className="rounded-full object-cover border"
                                    />
                                  </div>
                                  <div className="flex flex-col">
                                    <span className="font-medium truncate max-w-[150px]">
                                      {tutor.fullName || "N/A"}
                                    </span>
                                    {tutor.email && (
                                      <span className="text-muted-foreground truncate max-w-[150px]">
                                        {tutor.email}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </HoverCardContent>
                        </HoverCard>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        None
                      </span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
      <AlertDialog
        open={isConfirmDialogOpen}
        onOpenChange={setIsConfirmDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Tutor Assignment</AlertDialogTitle>
            <AlertDialogDescription>
              Assign tutor{" "}
              <span className="font-semibold">
                {selectedTutorInfo?.fullName || "selected tutor"}
              </span>{" "}
              to <span className="font-semibold">{selectedStudentsCount}</span>{" "}
              selected student(s)? This action might override current
              assignments.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => !isUpdatingTutor && setIsConfirmDialogOpen(false)}
              disabled={isUpdatingTutor}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleUpdateTutor}
              disabled={isUpdatingTutor}
            >
              {isUpdatingTutor && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Confirm Assign
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card >
  );
}
