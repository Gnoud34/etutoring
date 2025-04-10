
"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { ArrowLeft, CalendarDays, Users } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";

import ScheduleComponent, { ScheduleData } from "@/components/client/Schedule";

interface TutorInfo {
  id: string;
  fullName: string | null;
  avatarUrl?: string | null;
  email: string;
}

interface Student {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl?: string | null;
  gender: string | null;
  dateOfBirth: string | null;
  phoneNumber: string | null;
  address: string | null;
  tutors: TutorInfo[];
}

const getInitials = (name: string | null | undefined): string => {
  if (!name) return "?";
  const names = name.trim().split(" ");
  if (names.length === 1) return names[0][0]?.toUpperCase() || "?";
  return (
    (names[0][0]?.toUpperCase() || "") +
    (names[names.length - 1][0]?.toUpperCase() || "")
  );
};

const formattedDateOfBirth = (dateString: string | null): string | null => {
  if (!dateString) return null;
  try {
    const date = new Date(dateString);

    const utcDate = new Date(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate()
    );
    return utcDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      timeZone: "UTC",
    });
  } catch (e) {
    console.error("Error formatting date:", e);
    return dateString;
  }
};

const renderDetail = (
  value: string | number | null | undefined,
  fallback = "N/A"
): React.ReactNode => {
  if (value === null || value === undefined || value === "") {
    return (
      <span className="italic text-xs text-muted-foreground">{fallback}</span>
    );
  }
  if (typeof value === "string" || typeof value === "number") return value;

  return (
    <span className="italic text-xs text-muted-foreground">{fallback}</span>
  );
};

export default function StudentDetailPage() {
  const { id } = useParams();
  const studentId = Array.isArray(id) ? id[0] : id;
  const router = useRouter();
  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [schedules, setSchedules] = useState<ScheduleData[]>([]);
  const [loadingSchedules, setLoadingSchedules] = useState(true);
  const [scheduleError, setScheduleError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStudent() {
      if (!studentId) {
        setError("Invalid or missing Student ID.");
        toast.error("Invalid or missing Student ID.");
        setLoading(false);
        setLoadingSchedules(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const response = await fetch(`/api/students?id=${studentId}`);
        let result;
        try {
          result = await response.json();
        } catch (jsonError) {
          throw new Error(
            `HTTP error ${response.status}: ${response.statusText}. Could not get valid JSON from server.`
          );
        }

        if (!response.ok) {
          const errorMessage =
            result?.message ||
            `Failed to fetch student data (${response.status})`;
          throw new Error(errorMessage);
        }
        if (!result.success) {
          throw new Error(
            result.message || "Request failed to get student data."
          );
        }
        setStudent(result.data as Student);
      } catch (err) {
        console.error("Error loading student info:", err);
        const errorMessage =
          err instanceof Error
            ? err.message
            : "An unknown error occurred while fetching student data.";
        setError(errorMessage);
        toast.error(errorMessage);
        setLoadingSchedules(false);
      } finally {
        setLoading(false);
      }
    }
    fetchStudent();
  }, [studentId]);

  useEffect(() => {
    if (loading || !student?.id) {
      if (!loading && error) {
        setLoadingSchedules(false);
      }
      return;
    }

    async function fetchStudentSchedules() {
      setLoadingSchedules(true);
      setScheduleError(null);
      try {
        const response = await fetch("/api/schedules");
        const result = await response.json();

        if (result.success && Array.isArray(result.data)) {
          const relevantSchedules = result.data.filter(
            (sch: any) => sch.tutorStudent?.Student?.id === student.id
          );
          const schedulesWithDates = relevantSchedules.map((s: any) => ({
            ...s,

            startTime: s.startTime ? new Date(s.startTime) : new Date(),
            endTime: s.endTime ? new Date(s.endTime) : new Date(),
          }));
          setSchedules(schedulesWithDates);
        } else {
          throw new Error(
            result.message || "Failed to load schedules from API"
          );
        }
      } catch (err) {
        console.error("Error loading schedules for student:", err);
        const scheduleErrorMessage =
          err instanceof Error ? err.message : "Could not load schedules.";
        setScheduleError(scheduleErrorMessage);

        if (!error) {
          toast.error(scheduleErrorMessage);
        }
        setSchedules([]);
      } finally {
        setLoadingSchedules(false);
      }
    }

    fetchStudentSchedules();
  }, [student?.id, loading, error]);

  if (loading) {
    return (
      <div className="container mx-auto p-4 lg:p-6 space-y-6">
        <Skeleton className="h-9 w-20 mb-4" />
        <Card className="overflow-hidden">
          <CardHeader className="bg-muted/40 p-4 lg:p-6">
            <div className="flex flex-col sm:flex-row items-start gap-4 lg:gap-6">
              <div className="flex items-start gap-4 flex-grow">
                <Skeleton className="h-20 w-20 lg:h-24 lg:w-24 rounded-full flex-shrink-0" />
                <div className="space-y-2 mt-1 flex-grow">
                  <Skeleton className="h-7 w-3/4 lg:h-8" />
                  <Skeleton className="h-4 w-full lg:w-5/6" />
                </div>
              </div>
              <div className="text-sm w-full sm:w-auto space-y-1.5 mt-2 sm:mt-1 flex-shrink-0">
                <Skeleton className="h-4 w-36 sm:w-40" />
                <Skeleton className="h-4 w-28 sm:w-32" />
                <Skeleton className="h-4 w-32 sm:w-36" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-4 lg:p-6 pt-4 text-sm border-t">
            <Skeleton className="h-4 w-16 mb-1" />
            <Skeleton className="h-4 w-full" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-32 mt-1" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-10 w-full rounded-md border" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-4 w-32 mt-1" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-10 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-4 flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        <div className="text-center bg-destructive/10 border border-destructive/30 rounded-lg p-6 max-w-md">
          <h2 className="text-xl font-semibold text-destructive mb-3">
            Could Not Load Student Data
          </h2>
          <p className="text-destructive/90 mb-6">{error}</p>
          <Button
            variant="outline"
            onClick={() => router.back()}
            className="flex items-center gap-2 mx-auto"
          >
            <ArrowLeft size={16} /> Go Back
          </Button>
        </div>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="container mx-auto p-4 flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        <div className="text-center">
          <p className="text-xl font-semibold text-muted-foreground mb-6">
            Student information not found.
          </p>
          <Button
            variant="outline"
            onClick={() => router.back()}
            className="flex items-center gap-2 mx-auto"
          >
            <ArrowLeft size={16} /> Go Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 lg:p-6 space-y-6">
      <Button
        variant="outline"
        size="sm"
        onClick={() => router.back()}
        className="mb-4 inline-flex items-center gap-1.5"
      >
        <ArrowLeft size={14} /> Back
      </Button>

      <Card className="overflow-hidden">
        <CardHeader className="bg-muted/40 p-4 lg:p-6">
          <div className="flex flex-col sm:flex-row items-start gap-4 lg:gap-6">
            <div className="flex items-start gap-4 flex-grow">
              <Avatar className="h-20 w-20 lg:h-24 lg:w-24 border flex-shrink-0">
                <AvatarImage
                  src={student.avatarUrl ?? undefined}
                  alt={student.fullName ?? "Student"}
                />
                <AvatarFallback>{getInitials(student.fullName)}</AvatarFallback>
              </Avatar>
              <div className="grid gap-0.5 mt-1">
                <CardTitle className="text-2xl lg:text-3xl">
                  {renderDetail(student.fullName, "Name N/A")}
                </CardTitle>
                <CardDescription>{student.email}</CardDescription>
              </div>
            </div>
            <div className="text-sm w-full sm:w-auto sm:text-right mt-2 sm:mt-1 flex-shrink-0">
              <dl className="space-y-1.5">
                <div className="flex justify-between sm:justify-end items-center gap-2">
                  <dt className="text-muted-foreground">Phone:</dt>
                  <dd className="font-medium">
                    {renderDetail(student.phoneNumber)}
                  </dd>
                </div>
                <div className="flex justify-between sm:justify-end items-center gap-2">
                  <dt className="text-muted-foreground">Gender:</dt>
                  <dd className="font-medium">
                    {renderDetail(student.gender)}
                  </dd>
                </div>
                <div className="flex justify-between sm:justify-end items-center gap-2">
                  <dt className="text-muted-foreground">Birthdate:</dt>
                  <dd className="font-medium">
                    {renderDetail(formattedDateOfBirth(student.dateOfBirth))}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </CardHeader>
        {student.address && (
          <CardContent className="p-4 lg:p-6 pt-4 text-sm border-t">
            <div>
              <dt className="font-semibold mb-1 text-muted-foreground">
                Address
              </dt>
              <dd>{renderDetail(student.address)}</dd>
            </div>
          </CardContent>
        )}
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Users className="h-5 w-5 text-muted-foreground" /> Assigned Tutors
          </CardTitle>
          <CardDescription>
            {student.tutors && student.tutors.length > 0
              ? `Total: ${student.tutors.length} tutor(s)`
              : "No tutors assigned yet."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {student.tutors && student.tutors.length > 0 ? (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[60px] pl-4">Avatar</TableHead>
                    <TableHead className="pl-2">Full Name</TableHead>
                    <TableHead>Email</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {student.tutors.map((tutor) => (
                    <TableRow key={tutor.id}>
                      <TableCell className="pl-4">
                        <Avatar className="h-9 w-9 border">
                          <AvatarImage
                            src={tutor.avatarUrl ?? undefined}
                            alt={tutor.fullName ?? "Tutor"}
                          />
                          <AvatarFallback>
                            {getInitials(tutor.fullName)}
                          </AvatarFallback>
                        </Avatar>
                      </TableCell>
                      <TableCell className="font-medium pl-2">
                        <Link
                          href={`/tutors/${tutor.id}`}
                          className="hover:underline hover:text-primary"
                        >
                          {renderDetail(tutor.fullName, "No Name")}
                        </Link>
                      </TableCell>
                      <TableCell>{tutor.email}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground italic text-center py-4">
              This student is not currently assigned to any tutor.
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <CalendarDays className="h-5 w-5 text-muted-foreground" /> Schedule
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loadingSchedules ? (
            <div className="p-6">
              {" "}
              <Skeleton className="h-20 w-full" />
            </div>
          ) : scheduleError ? (
            <p className="p-6 text-center text-destructive italic">
              Error loading schedules: {scheduleError}
            </p>
          ) : schedules.length > 0 ? (
            <ScheduleComponent
              schedules={schedules}
              showStudentColumn={false}
              showTutorColumn={true}
            />
          ) : (
            <p className="p-6 text-center text-muted-foreground italic">
              No schedule found for this student.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
