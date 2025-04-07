"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Loader2,
  AlertTriangle,
  ArrowLeft,
  User,
  GraduationCap,
  Clock,
  CalendarCheck2,
  StickyNote,
  Video,
  CheckCircle2,
  XCircle,
  Info,
  UserCheck,
  ExternalLink,
  ChevronDown,
  Check,
  X,
  Edit,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";

// --- Types ---
type UserRole = "ADMIN" | "TUTOR" | "STUDENT" | null;
interface CurrentUserData {
  id: string;
  role: UserRole;
}
interface UserInfo {
  id: string;
  fullName: string | null;
  avatarUrl?: string | null;
  email?: string;
}
interface ScheduleDetailData {
  id: string;
  startTime: string | Date;
  endTime: string | Date;
  attendance: boolean | null;
  note: string | null;
  meetingUrl: string | null;
  tutorStudent: {
    id: string;
    Tutor: UserInfo | null;
    Student: UserInfo | null;
  } | null;
}

// --- Helper Functions ---
const getInitials = (name: string | null | undefined): string => {
  if (!name) return "?";
  const names = name.trim().split(" ");
  if (names.length === 1) return names[0][0]?.toUpperCase() || "?";
  return (
    (names[0][0]?.toUpperCase() || "") +
    (names[names.length - 1][0]?.toUpperCase() || "")
  );
};

const formatDateTime = (dateTime: string | Date | null | undefined): string => {
  if (!dateTime) return "N/A";
  try {
    return new Date(dateTime).toLocaleString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch (e) {
    return "Invalid Date";
  }
};

const renderDetail = (
  value: string | number | null | undefined,
  fallback = "N/A"
): React.ReactNode => {
  if (value === null || value === undefined || value === "") {
    return (
      <span className="italic text-sm text-muted-foreground">{fallback}</span>
    );
  }
  if (typeof value === "string" || typeof value === "number") return value;
  return (
    <span className="italic text-sm text-muted-foreground">{fallback}</span>
  );
};

// --- Component ---
export default function ScheduleDetailPage() {
  const params = useParams();
  const router = useRouter();
  const scheduleId = Array.isArray(params.id) ? params.id[0] : params.id;

  const [schedule, setSchedule] = useState<ScheduleDetailData | null>(null);
  const [currentUser, setCurrentUser] = useState<CurrentUserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdatingAttendance, setIsUpdatingAttendance] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!scheduleId) {
      setError("Invalid Schedule ID.");
      setIsLoading(false);
      toast.error("Invalid Schedule ID.");
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const [userRes, scheduleRes] = await Promise.all([
        fetch("/api/auth/me"),
        fetch(`/api/schedules?id=${scheduleId}`),
      ]);
      if (!userRes.ok) {
        if (userRes.status === 401) {
          toast.error("Authentication required.");
          router.push("/login");
          return;
        }
        throw new Error(`Failed to fetch user info (${userRes.status})`);
      }
      const userData: CurrentUserData = await userRes.json();
      setCurrentUser(userData);
      if (!scheduleRes.ok) {
        if (scheduleRes.status === 404) {
          throw new Error("Schedule not found.");
        }
        throw new Error(
          `Failed to fetch schedule details (${scheduleRes.status})`
        );
      }
      const scheduleData = await scheduleRes.json();
      if (!scheduleData.success || !scheduleData.data) {
        if (
          scheduleRes.status === 404 ||
          scheduleData.message?.toLowerCase().includes("not found")
        ) {
          throw new Error("Schedule not found.");
        }
        throw new Error(scheduleData.message || "Invalid schedule data.");
      }
      setSchedule(scheduleData.data);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "An error occurred.";
      console.error("Error loading schedule detail:", err);
      setError(message);
      toast.error(message);
      setSchedule(null);
    } finally {
      setIsLoading(false);
    }
  }, [scheduleId, router]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAttendanceUpdate = async (newStatus: boolean) => {
    if (!scheduleId || isUpdatingAttendance) return;
    setIsUpdatingAttendance(true);
    try {
      const response = await fetch(`/api/attendance?id=${scheduleId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attendance: newStatus }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(
          result.message || `Failed to update attendance (${response.status})`
        );
      }
      setSchedule((prev) =>
        prev
          ? { ...prev, attendance: result.data?.attendance ?? newStatus }
          : null
      );
      toast.success(
        `Attendance marked as ${newStatus ? "Present" : "Absent"}.`
      );
      setError(null);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to update attendance.";
      console.error("Error updating attendance:", err);
      toast.error(`Update failed: ${message}`);
    } finally {
      setIsUpdatingAttendance(false);
    }
  };

  const canMarkAttendance = useMemo(() => {
    if (!currentUser || !schedule?.tutorStudent?.Tutor) return false;
    return (
      currentUser.role === "ADMIN" ||
      (currentUser.role === "TUTOR" &&
        currentUser.id === schedule.tutorStudent.Tutor.id)
    );
  }, [currentUser, schedule]);

  const isAdmin = useMemo(() => currentUser?.role === "ADMIN", [currentUser]);

  const isScheduleInFuture = useMemo(() => {
    if (!schedule?.endTime) return false;
    try {
      return new Date(schedule.endTime) > new Date();
    } catch {
      return false;
    }
  }, [schedule]);

  const getAttendanceDisplay = (
    status: boolean | null
  ): {
    text: string;
    variant: "success" | "destructive" | "outline";
    className?: string;
  } => {
    if (status === true)
      return {
        text: "Present",
        variant: "success",
        className:
          "text-success-foreground border-green-300 dark:border-green-700",
      };
    if (status === false)
      return {
        text: "Absent",
        variant: "destructive",
        className:
          "text-destructive-foreground border-red-300 dark:border-red-700",
      };
    return {
      text: "N/A",
      variant: "outline",
      className: "text-muted-foreground",
    };
  };

  // --- Render Logic ---
  if (isLoading) {
    return (
      <div className="container mx-auto p-4 lg:p-6 space-y-6">
        {" "}
        <Skeleton className="h-9 w-20 mb-4" />{" "}
        <Skeleton className="h-80 rounded-lg" />{" "}
        <Skeleton className="h-[600px] rounded-lg" />{" "}
      </div>
    );
  }
  if (error && !schedule) {
    return (
      <div className="container mx-auto p-4 flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        {" "}
        <div className="text-center bg-destructive/10 border border-destructive/30 rounded-lg p-6 max-w-md">
          {" "}
          <h2 className="text-xl font-semibold text-destructive mb-3">
            Error Loading Schedule
          </h2>{" "}
          <p className="text-destructive/90 mb-6">{error}</p>{" "}
          <Button
            variant="outline"
            onClick={() => router.back()}
            className="flex items-center gap-2 mx-auto"
          >
            {" "}
            <ArrowLeft size={16} /> Go Back{" "}
          </Button>{" "}
        </div>{" "}
      </div>
    );
  }
  if (!schedule) {
    return (
      <div className="container mx-auto p-4 flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        {" "}
        <div className="text-center">
          {" "}
          <p className="text-xl font-semibold text-muted-foreground mb-6">
            Schedule details not found.
          </p>{" "}
          <Button
            variant="outline"
            onClick={() => router.back()}
            className="flex items-center gap-2 mx-auto"
          >
            {" "}
            <ArrowLeft size={16} /> Go Back{" "}
          </Button>{" "}
        </div>{" "}
      </div>
    );
  }

  const { tutorStudent, startTime, endTime, note, meetingUrl, attendance } =
    schedule;
  const tutor = tutorStudent?.Tutor;
  const student = tutorStudent?.Student;
  const attendanceInfo = getAttendanceDisplay(attendance);

  return (
    <div className="container mx-auto p-4 lg:p-6 space-y-6">
      <div className="flex justify-between items-center mb-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5"
        >
          <ArrowLeft size={14} /> Back to List
        </Button>

        {isAdmin && isScheduleInFuture && (
          <Button variant="secondary" size="sm" asChild>
            <Link href={`/schedules/edit/${scheduleId}`}>
              <Edit className="mr-1.5 h-4 w-4" /> Edit Schedule
            </Link>
          </Button>
        )}
        {isAdmin && !isScheduleInFuture && (
          <Button
            variant="secondary"
            size="sm"
            disabled
            title="Cannot edit past schedules"
          >
            <Edit className="mr-1.5 h-4 w-4" /> Edit Schedule
          </Button>
        )}
      </div>

      {/* Card 1: Info + Attendance */}
      <Card>
        <CardContent className="p-5 sm:p-6 space-y-5">
          {/* Tutor & Student Info Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
            <div className="flex items-start gap-3">
              {" "}
              <Avatar className="h-10 w-10 border mt-0.5">
                {" "}
                {tutor?.avatarUrl && (
                  <AvatarImage
                    src={tutor.avatarUrl}
                    alt={tutor.fullName ?? "T"}
                  />
                )}{" "}
                <AvatarFallback>{getInitials(tutor?.fullName)}</AvatarFallback>{" "}
              </Avatar>{" "}
              <div className="space-y-0.5">
                {" "}
                <span className="text-xs text-muted-foreground block">
                  Tutor
                </span>{" "}
                {tutor ? (
                  <Link
                    href={`/tutors/${tutor.id}`}
                    className="font-semibold hover:underline hover:text-primary"
                  >
                    {renderDetail(tutor.fullName)}
                  </Link>
                ) : (
                  renderDetail(null)
                )}{" "}
              </div>{" "}
            </div>
            <div className="flex items-start gap-3">
              {" "}
              <Avatar className="h-10 w-10 border mt-0.5">
                {" "}
                {student?.avatarUrl && (
                  <AvatarImage
                    src={student.avatarUrl}
                    alt={student.fullName ?? "S"}
                  />
                )}{" "}
                <AvatarFallback>
                  {getInitials(student?.fullName)}
                </AvatarFallback>{" "}
              </Avatar>{" "}
              <div className="space-y-0.5">
                {" "}
                <span className="text-xs text-muted-foreground block">
                  Student
                </span>{" "}
                {student ? (
                  <Link
                    href={`/students/${student.id}`}
                    className="font-semibold hover:underline hover:text-primary"
                  >
                    {renderDetail(student.fullName)}
                  </Link>
                ) : (
                  renderDetail(null)
                )}{" "}
              </div>{" "}
            </div>
          </div>
          <Separator />
          {/* Time & Note Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
            <div className="flex items-center gap-3">
              {" "}
              <Clock className="h-4 w-4 text-muted-foreground flex-shrink-0" />{" "}
              <span className="text-sm font-medium w-16 shrink-0">Start:</span>{" "}
              <span className="text-sm font-medium">
                {formatDateTime(startTime)}
              </span>{" "}
            </div>
            <div className="flex items-center gap-3">
              {" "}
              <Clock className="h-4 w-4 text-muted-foreground flex-shrink-0" />{" "}
              <span className="text-sm font-medium w-16 shrink-0">End:</span>{" "}
              <span className="text-sm font-medium">
                {formatDateTime(endTime)}
              </span>{" "}
            </div>
            <div className="flex items-start gap-3 sm:col-span-2 pt-1">
              {" "}
              <StickyNote className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />{" "}
              <span className="text-sm font-medium w-16 shrink-0">Note:</span>{" "}
              <p className="text-sm text-muted-foreground">
                {renderDetail(note, "No notes.")}
              </p>{" "}
            </div>
          </div>
          <Separator />
          {/* Attendance Section */}
          <div className="flex flex-col sm:flex-row items-center sm:justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              {" "}
              <CalendarCheck2 className="h-5 w-5 text-muted-foreground flex-shrink-0" />{" "}
              <span className="font-semibold">Attendance Status:</span>{" "}
            </div>
            <div className="flex-shrink-0">
              {canMarkAttendance ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild disabled={isUpdatingAttendance}>
                    <Button
                      variant={
                        attendanceInfo.variant === "outline"
                          ? "secondary"
                          : attendanceInfo.variant
                      }
                      size="sm"
                      className={cn(
                        "h-8 px-3 text-xs w-[100px] justify-between",
                        attendanceInfo.className
                      )}
                    >
                      {isUpdatingAttendance ? (
                        <Loader2 className="h-4 w-4 animate-spin mx-auto" />
                      ) : (
                        /* FIX: Wrapped in single span */
                        <span className="flex items-center justify-between w-full">
                          <span>{attendanceInfo.text}</span>
                          <ChevronDown className="h-3 w-3 ml-1 opacity-50" />
                        </span>
                      )}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onSelect={() => handleAttendanceUpdate(true)}
                      disabled={isUpdatingAttendance || attendance === true}
                      className="focus:bg-green-100/50 focus:text-green-700"
                    >
                      {" "}
                      <Check className="mr-2 h-4 w-4 text-green-600" />{" "}
                      <span>Present</span>{" "}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={() => handleAttendanceUpdate(false)}
                      disabled={isUpdatingAttendance || attendance === false}
                      className="focus:bg-red-100/50 focus:text-red-700"
                    >
                      {" "}
                      <X className="mr-2 h-4 w-4 text-red-600" />{" "}
                      <span>Absent</span>{" "}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Badge
                  variant={attendanceInfo.variant}
                  className={cn("text-sm", attendanceInfo.className)}
                >
                  {" "}
                  {attendanceInfo.text}{" "}
                </Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Card 2: Meeting Iframe */}
      <Card>
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Video className="h-5 w-5 text-primary" /> Meeting Room{" "}
          </CardTitle>{" "}
          <CardDescription>
            Join the online session directly here.
          </CardDescription>{" "}
        </CardHeader>
        <CardContent>
          {" "}
          {meetingUrl ? (
            <iframe
              src={meetingUrl}
              title="Online Meeting Room"
              allow="camera; microphone; fullscreen; speaker; display-capture"
              allowFullScreen
              className="w-full aspect-video border-0 rounded-md bg-muted"
            >
              {" "}
              Your browser does not support iframes.{" "}
              <a href={meetingUrl} target="_blank" rel="noopener noreferrer">
                {meetingUrl}
              </a>{" "}
            </iframe>
          ) : (
            <div className="text-center py-10 text-muted-foreground italic">
              {" "}
              No meeting link is available for this schedule.{" "}
            </div>
          )}{" "}
        </CardContent>
      </Card>
    </div>
  );
}
