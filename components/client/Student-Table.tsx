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
  role?: string;
  tutors: TutorInfo[];
  isSelected?: boolean;
}

interface TutorForSelect {
  id: string;
  fullName: string | null;
}

const DEFAULT_AVATAR =
  "https://supabase.digii.vn/storage/v1/object/public/image/default_avatar.jpeg";

export default function StudentsTable() {
  const [searchTerm, setSearchTerm] = useState("");
  const [students, setStudents] = useState<StudentWithTutors[]>([]);
  const [tutors, setTutors] = useState<TutorForSelect[]>([]);
  const [selectedTutorId, setSelectedTutorId] = useState<string>("");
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
      let studentData: StudentWithTutors[] = [];
      let tutorData: TutorForSelect[] = [];

      try {
        const [studentsRes, tutorsRes] = await Promise.allSettled([
          fetch("/api/students"),
          fetch("/api/tutors"),
        ]);

        if (studentsRes.status === "fulfilled" && studentsRes.value.ok) {
          const studentsApiResponse = await studentsRes.value.json();
          if (
            studentsApiResponse.success &&
            Array.isArray(studentsApiResponse.data)
          ) {
            studentData = studentsApiResponse.data.map(
              (student: StudentWithTutors) => ({
                ...student,
                isSelected: false,
              })
            );
          } else {
            throw new Error(
              studentsApiResponse.message || "Invalid student data format"
            );
          }
        } else if (
          studentsRes.status === "rejected" ||
          (studentsRes.status === "fulfilled" && !studentsRes.value.ok)
        ) {
          const status =
            studentsRes.status === "fulfilled"
              ? studentsRes.value.status
              : "unknown";
          const errData =
            studentsRes.status === "fulfilled"
              ? await studentsRes.value.json().catch(() => ({}))
              : {};
          throw new Error(
            errData.message || `Failed to fetch students (status: ${status})`
          );
        }

        if (tutorsRes.status === "fulfilled" && tutorsRes.value.ok) {
          const tutorsApiResponse = await tutorsRes.value.json();
          if (
            tutorsApiResponse.success &&
            Array.isArray(tutorsApiResponse.data)
          ) {
            tutorData = tutorsApiResponse.data;
          } else {
            console.warn(
              "Could not parse tutor list:",
              tutorsApiResponse.message
            );
          }
        } else if (
          tutorsRes.status === "fulfilled" &&
          tutorsRes.value.status === 403
        ) {
          console.warn(
            "User does not have permission to load tutor list for assignment."
          );
        } else if (
          tutorsRes.status === "rejected" ||
          (tutorsRes.status === "fulfilled" && !tutorsRes.value.ok)
        ) {
          const status =
            tutorsRes.status === "fulfilled"
              ? tutorsRes.value.status
              : "unknown";
          const errData =
            tutorsRes.status === "fulfilled"
              ? await tutorsRes.value.json().catch(() => ({}))
              : {};
          console.error(
            `Failed to fetch tutors for dropdown (status: ${status}): ${
              errData.message || "Unknown error"
            }`
          );
          toast.error("Failed to load tutor list for assignment.");
        }

        setStudents(studentData);
        setTutors(
          tutorData.sort((a, b) =>
            (a.fullName || "").localeCompare(b.fullName || "")
          )
        );
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Failed to load page data.";
        console.error("Failed to fetch table data:", err);
        setError(message);
        setStudents([]);
        setTutors([]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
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

  const handleIndividualSelect = (id: string, checked: boolean) => {
    setSelectedStudentIds((prev) => {
      const newSelection = new Set(prev);
      if (checked) {
        newSelection.add(id);
      } else {
        newSelection.delete(id);
      }
      return newSelection;
    });
  };

  const isAllFilteredSelected = useMemo(() => {
    return (
      filteredStudents.length > 0 &&
      filteredStudents.every((s) => selectedStudentIds.has(s.id))
    );
  }, [filteredStudents, selectedStudentIds]);

  const handleSelectAll = (checked: boolean | "indeterminate") => {
    if (checked === true) {
      setSelectedStudentIds(new Set(filteredStudents.map((s) => s.id)));
    } else {
      setSelectedStudentIds(new Set());
    }
  };

  const triggerConfirmDialog = () => {
    if (!selectedTutorId || selectedStudentIds.size === 0) {
      toast.error("Please select students and a tutor first.");
      return;
    }
    setIsConfirmDialogOpen(true);
  };

  const handleUpdateTutor = async () => {
    const studentIdArray = Array.from(selectedStudentIds);
    if (!selectedTutorId || studentIdArray.length === 0) return;
    setIsUpdatingTutor(true);

    try {
      const response = await fetch("/api/tutorstudents/edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tutorId: selectedTutorId,
          studentIds: studentIdArray,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to update tutor assignment");
      }

      toast.success(data.message || "Tutor assigned successfully!");

      const studentsRes = await fetch("/api/students");
      const studentsData = await studentsRes.json();
      if (studentsData.success && Array.isArray(studentsData.data)) {
        setStudents(
          studentsData.data.map((s: StudentWithTutors) => ({
            ...s,
            isSelected: false,
          }))
        );
      } else {
        setStudents((prev) => prev.map((s) => ({ ...s, isSelected: false })));
        console.error("Failed to refetch student list after assignment.");
      }

      setSelectedTutorId("");
      setSelectedStudentIds(new Set());
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Assignment failed");
    } finally {
      setIsUpdatingTutor(false);
      setIsConfirmDialogOpen(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4 p-4">
        <div className="flex justify-between items-center">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-9 w-32" />
        </div>
        <Skeleton className="h-[500px] w-full rounded-md" />
      </div>
    );
  }
  if (error && students.length === 0) {
    return (
      <div className="flex flex-col justify-center items-center h-64 text-destructive">
        <AlertTriangle className="h-8 w-8 mb-2" />
        <p>Error loading students:</p>
        <p className="text-sm">{error}</p>
      </div>
    );
  }

  const selectedStudentsCount = selectedStudentIds.size;
  const selectedTutorInfo = tutors.find((t) => t.id === selectedTutorId);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Students List</CardTitle>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
          <div className="relative w-full sm:w-auto">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search name, email, phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 w-full max-w-xs"
            />
          </div>

          {selectedStudentsCount > 0 ? ( // Show assign controls only when students are selected
            tutors.length > 0 ? (
              <div className="flex items-center justify-end gap-2 w-full sm:w-auto flex-wrap">
                <span className="text-sm font-medium whitespace-nowrap">
                  {selectedStudentsCount} selected
                </span>
                <Select
                  value={selectedTutorId}
                  onValueChange={setSelectedTutorId}
                >
                  <SelectTrigger className="w-full sm:w-[180px] h-9">
                    <SelectValue placeholder="Assign Tutor" />
                  </SelectTrigger>
                  <SelectContent>
                    {tutors.map((tutor) => (
                      <SelectItem key={tutor.id} value={tutor.id}>
                        {tutor.fullName || `Tutor ${tutor.id.substring(0, 4)}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  disabled={!selectedTutorId || isUpdatingTutor}
                  onClick={triggerConfirmDialog}
                  size="sm"
                >
                  {isUpdatingTutor && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Assign Tutor
                </Button>
              </div>
            ) : (
              <div className="text-sm text-muted-foreground text-right w-full sm:w-auto sm:ml-auto">
                (No tutors available to assign)
              </div>
            )
          ) : null}
        </div>
      </CardHeader>
      <CardContent>
        {error && students.length > 0 && (
          <p className="text-sm text-destructive mb-2">{error}</p>
        )}
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]">
                  <Checkbox
                    checked={
                      isAllFilteredSelected
                        ? true
                        : selectedStudentIds.size > 0
                        ? "indeterminate"
                        : false
                    }
                    onCheckedChange={handleSelectAll}
                    aria-label="Select all filtered students"
                    disabled={filteredStudents.length === 0}
                  />
                </TableHead>
                <TableHead className="w-[60px] font-bold">Avatar</TableHead>
                <TableHead className="font-bold">Fullname</TableHead>
                <TableHead className="hidden sm:table-cell font-bold">
                  Gender
                </TableHead>
                <TableHead className="hidden md:table-cell font-bold">
                  Date of Birth
                </TableHead>
                <TableHead className="hidden md:table-cell font-bold">
                  Phone
                </TableHead>
                <TableHead className="font-bold">Email</TableHead>
                <TableHead className="hidden lg:table-cell font-bold">
                  Address
                </TableHead>
                <TableHead className="hidden lg:table-cell font-bold">
                  Assigned Tutor
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStudents.length === 0 && !isLoading && (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="h-24 text-center text-muted-foreground"
                  >
                    {searchTerm
                      ? "No students match your search."
                      : "No students found."}
                  </TableCell>
                </TableRow>
              )}
              {filteredStudents.map((student) => (
                <TableRow
                  key={student.id}
                  data-state={
                    selectedStudentIds.has(student.id) ? "selected" : ""
                  }
                >
                  <TableCell>
                    <Checkbox
                      checked={selectedStudentIds.has(student.id)}
                      onCheckedChange={(checked) =>
                        handleIndividualSelect(student.id, !!checked)
                      }
                      aria-label={`Select ${student.fullName || "student"}`}
                    />
                  </TableCell>
                  <TableCell className="p-1">
                    <div className="relative h-10 w-10">
                      <Image
                        src={student.avatarUrl || DEFAULT_AVATAR}
                        alt={student.fullName || "Student Avatar"}
                        fill
                        sizes="40px"
                        className="rounded-md object-cover border"
                      />
                    </div>
                  </TableCell>
                  <TableCell className="font-bold">
                    <Link
                      href={`/students/${student.id}`}
                      className="hover:text-primary"
                    >
                      {student.fullName || "N/A"}
                    </Link>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    {student.gender || "N/A"}
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {student.dateOfBirth
                      ? new Date(student.dateOfBirth).toLocaleDateString(
                          "vi-VN",
                          {
                            year: "numeric",
                            month: "2-digit",
                            day: "2-digit",
                          }
                        )
                      : "N/A"}
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-primary">
                    <a
                      href={`tel:${student.phoneNumber}`}
                      className="hover:font-bold"
                    >
                      {student.phoneNumber || "N/A"}
                    </a>
                  </TableCell>
                  <TableCell className="text-primary">
                    <a
                      href={`mailto:${student.email}`}
                      className="hover:font-bold "
                    >
                      {student.email}
                    </a>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    {student.address || "N/A"}
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    {student.tutors && student.tutors.length > 0 ? (
                      <div className="flex items-center">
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
                              <span className="text-xs truncate max-w-[80px]">
                                {student.tutors[0].fullName || "N/A"}
                              </span>
                              {student.tutors.length > 1 && (
                                <span className="text-xs text-muted-foreground">
                                  +{student.tutors.length - 1}
                                </span>
                              )}
                            </span>
                          </HoverCardTrigger>
                          <HoverCardContent
                            className="w-auto p-3"
                            side="top"
                            align="start"
                          >
                            <div className="text-sm font-medium mb-2 border-b pb-1">
                              Assigned Tutors:
                            </div>
                            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                              {student.tutors.map((tutor) => (
                                <div
                                  key={tutor.id}
                                  className="flex items-center gap-2 text-xs p-1 rounded hover:bg-muted/50"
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
                                  <div className="flex flex-col items-start">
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
    </Card>
  );
}
