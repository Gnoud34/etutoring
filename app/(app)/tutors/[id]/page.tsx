"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CalendarDays, Users } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import ScheduleComponent, { ScheduleData } from "@/components/client/Schedule";
import { cn } from "@/lib/utils";

interface StudentInfo {
  id: string;
  fullName: string | null;
  avatarUrl?: string | null;
  email: string;
}

interface Tutor {
  id: string;
  fullName: string | null;
  gender: string | null;
  dateOfBirth: string | null;
  phoneNumber: string | null;
  address: string | null;
  email: string;
  avatarUrl: string | null;
  students: StudentInfo[];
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

export default function TutorDetailPage() {
  const { id } = useParams();
  const tutorId = Array.isArray(id) ? id[0] : id;
  const router = useRouter();
  const [tutor, setTutor] = useState<Tutor | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [schedules, setSchedules] = useState<ScheduleData[]>([]);
  const [loadingSchedules, setLoadingSchedules] = useState(true);
  const [scheduleError, setScheduleError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchTutor() {
      if (!tutorId) {
        setIsLoading(false);
        setLoadingSchedules(false);
        setError("Invalid or missing Tutor ID.");
        toast.error("Invalid or missing Tutor ID.");
        return;
      }
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch(`/api/tutors?id=${tutorId}`);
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
            `Failed to fetch tutor data (${response.status})`;
          throw new Error(errorMessage);
        }
        if (!result.success) {
          throw new Error(
            result.message || "Request failed to get tutor data."
          );
        }
        setTutor(result.data as Tutor);
      } catch (err) {
        console.error("Failed to load tutor info:", err);
        const errorMessage =
          err instanceof Error
            ? err.message
            : "An unknown error occurred while fetching tutor data.";
        setError(errorMessage);
        toast.error(errorMessage);
        setLoadingSchedules(false);
      } finally {
        setIsLoading(false);
      }
    }
    fetchTutor();
  }, [tutorId]);

  useEffect(() => {
    if (isLoading || !tutor?.id) {
      if (!isLoading && error) {
        setLoadingSchedules(false);
      }
      return;
    }

    async function fetchTutorSchedules() {
      setLoadingSchedules(true);
      setScheduleError(null);
      try {
        const response = await fetch("/api/schedules");
        const result = await response.json();

        if (result.success && Array.isArray(result.data)) {
          const relevantSchedules = result.data.filter(
            (sch: any) => sch.tutorStudent?.Tutor?.id === tutor.id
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
        console.error("Error loading schedules for tutor:", err);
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
    fetchTutorSchedules();
  }, [tutor?.id, isLoading, error]);

  if (isLoading) {
    return (
      <div className="container mx-auto p-4 lg:p-6 space-y-6 animate-pulse">
        <Skeleton className="h-9 w-20 mb-4" />
        <Card className="overflow-hidden">
          <CardHeader className="bg-muted/40 p-4 lg:p-6">
            <div className="flex flex-col sm:flex-row items-start gap-4 lg:gap-6">
              <div className="flex items-start gap-4 flex-grow">
                <Skeleton className="h-20 w-20 lg:h-24 lg:w-24 rounded-full flex-shrink-0" />
                <div className="grid gap-1.5 mt-1">
                  <Skeleton className="h-7 w-48 lg:h-8 lg:w-64" />
                  <Skeleton className="h-4 w-56" />
                </div>
              </div>
              <div className="w-full sm:w-auto mt-2 sm:mt-1 flex-shrink-0 space-y-2">
                <Skeleton className="h-4 w-36 ml-auto" />
                <Skeleton className="h-4 w-28 ml-auto" />
                <Skeleton className="h-4 w-32 ml-auto" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-4 lg:p-6 pt-4 text-sm border-t">
            <Skeleton className="h-4 w-20 mb-1.5" />
            <Skeleton className="h-4 w-full" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-52" />
            <Skeleton className="h-4 w-36 mt-1" />
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Skeleton className="h-10 w-full border-b" />
              <Skeleton className="h-12 w-full border-b" />
              <Skeleton className="h-12 w-full" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-40" />
          </CardHeader>
          <CardContent className="p-0">
            <div className="p-6">
              <Skeleton className="h-40 w-full" />
            </div>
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
            Could Not Load Tutor Data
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

  if (!tutor) {
    return (
      <div className="container mx-auto p-4 flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        <div className="text-center">
          <p className="text-xl font-semibold text-muted-foreground mb-6">
            Tutor information not found.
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
                  src={tutor.avatarUrl ?? undefined}
                  alt={tutor.fullName ?? "Tutor"}
                />
                <AvatarFallback>{getInitials(tutor.fullName)}</AvatarFallback>
              </Avatar>
              <div className="grid gap-0.5 mt-1">
                <CardTitle className="text-2xl lg:text-3xl">
                  {renderDetail(tutor.fullName, "Name N/A")}
                </CardTitle>
                <CardDescription>{tutor.email}</CardDescription>
              </div>
            </div>
            <div className="text-sm w-full sm:w-auto sm:text-right mt-2 sm:mt-1 flex-shrink-0">
              <dl className="space-y-1.5">
                <div className="flex justify-between sm:justify-end items-center gap-2">
                  <dt className="text-muted-foreground">Phone:</dt>
                  <dd className="font-medium">
                    {renderDetail(tutor.phoneNumber)}
                  </dd>
                </div>
                <div className="flex justify-between sm:justify-end items-center gap-2">
                  <dt className="text-muted-foreground">Gender:</dt>
                  <dd className="font-medium">{renderDetail(tutor.gender)}</dd>
                </div>
                <div className="flex justify-between sm:justify-end items-center gap-2">
                  <dt className="text-muted-foreground">Birthdate:</dt>
                  <dd className="font-medium">
                    {renderDetail(formattedDateOfBirth(tutor.dateOfBirth))}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </CardHeader>
        {tutor.address && (
          <CardContent className="p-4 lg:p-6 pt-4 text-sm border-t">
            <div>
              <dt className="font-semibold mb-1 text-muted-foreground">
                Address
              </dt>
              <dd>{renderDetail(tutor.address)}</dd>
            </div>
          </CardContent>
        )}
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Users className="h-5 w-5 text-muted-foreground" /> Assigned
            Students
          </CardTitle>
          <CardDescription>
            Total: {tutor.students.length} student(s)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {tutor.students.length > 0 ? (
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
                  {tutor.students.map((student) => (
                    <TableRow key={student.id}>
                      <TableCell className="pl-4">
                        <Avatar className="h-9 w-9 border">
                          <AvatarImage
                            src={student.avatarUrl ?? undefined}
                            alt={student.fullName ?? "Student"}
                          />
                          <AvatarFallback>
                            {getInitials(student.fullName)}
                          </AvatarFallback>
                        </Avatar>
                      </TableCell>
                      <TableCell className="font-medium pl-2">
                        <Link
                          href={`/students/${student.id}`}
                          className="hover:underline hover:text-primary"
                        >
                          {renderDetail(student.fullName, "No Name")}
                        </Link>
                      </TableCell>
                      <TableCell>{student.email}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground italic text-center py-4">
              No students assigned to this tutor yet.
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
              <Skeleton className="h-40 w-full" />
            </div>
          ) : scheduleError ? (
            <p className="p-6 text-center text-destructive italic">
              Error loading schedules: {scheduleError}
            </p>
          ) : schedules.length > 0 ? (
            <ScheduleComponent
              schedules={schedules}
              showStudentColumn={true}
              showTutorColumn={false}
            />
          ) : (
            <p className="p-6 text-center text-muted-foreground italic">
              No schedule recorded for this tutor yet.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
