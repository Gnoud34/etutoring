<<<<<<< HEAD
'use client'
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

interface Schedule {
  id: string;
  startTime: string;
  endTime: string;
  attendance?: boolean;
  note?: string;
  tutorStudent: {
    Student: { fullName: string; email: string };
    Tutor: { fullName: string; email: string };
  };
}

export default function ScheduleList() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const searchParams = useSearchParams();
  const tutorId = searchParams.get("tutorId");
  const studentId = searchParams.get("studentId");

  useEffect(() => {
    let url = "/api/schedules";
    if (tutorId) url += `?tutorId=${tutorId}`;
    if (studentId) url += `?studentId=${studentId}`;

    fetch(url)
      .then((res) => res.json())
      .then((data) => setSchedules(data.schedules))
      .catch((error) => console.error("Error loading schedules:", error));
  }, [tutorId, studentId]);

  return (
    <div>
      <h1>Schedule List</h1>
      {tutorId && <p>Showing schedules for Tutor ID: {tutorId}</p>}
      {studentId && <p>Showing schedules for Student ID: {studentId}</p>}

      <table >
        <thead>
          <tr>
            <th>Student</th>
            <th>Tutor</th>
            <th>Start Time</th>
            <th>End Time</th>
            <th>Attendance</th>
            <th>Note</th>
          </tr>
        </thead>
        <tbody>
          {schedules.map((schedule) => (
            <tr key={schedule.id}>
              <td>{schedule.tutorStudent.Student.fullName} ({schedule.tutorStudent.Student.email})</td>
              <td>{schedule.tutorStudent.Tutor.fullName} ({schedule.tutorStudent.Tutor.email})</td>
              <td>{new Date(schedule.startTime).toLocaleString()}</td>
              <td>{new Date(schedule.endTime).toLocaleString()}</td>
              <td>{schedule.attendance ? "attend" : "absent"}</td>
              <td>{schedule.note || "N/A"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
=======
"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { format, startOfDay, isSameDay } from "date-fns";
import {
  PlusCircle,
  Loader2,
  AlertTriangle,
  Search as SearchIcon,
  CalendarIcon,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { toast } from "sonner";
import ScheduleComponent, { ScheduleData } from "@/components/client/Schedule";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type UserRole = "ADMIN" | "TUTOR" | "STUDENT" | null;

interface CurrentUserData {
  id: string;
  fullName: string | null;
  email: string;
  role: UserRole;
}

export default function SchedulesPage() {
  const router = useRouter();
  const [schedules, setSchedules] = useState<ScheduleData[]>([]);
  const [currentUser, setCurrentUser] = useState<CurrentUserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [isUpdatingAttendanceMap, setIsUpdatingAttendanceMap] = useState<{
    [key: string]: boolean;
  }>({});

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const [userRes, schedulesRes] = await Promise.all([
          fetch("/api/auth/me"),
          fetch("/api/schedules"),
        ]);

        if (!userRes.ok) {
          if (userRes.status === 401) {
            toast.error("Please log in to view schedules.");
            router.push("/login");
            return;
          }
          const userErrData = await userRes.json().catch(() => ({}));
          throw new Error(
            userErrData.message ||
              `Failed to fetch user info (${userRes.status})`
          );
        }
        const userData: CurrentUserData = await userRes.json();
        setCurrentUser(userData);

        if (!schedulesRes.ok) {
          const scheduleErrData = await schedulesRes.json().catch(() => ({}));
          throw new Error(
            scheduleErrData.message ||
              `Failed to fetch schedules (${schedulesRes.status})`
          );
        }
        const scheduleData = await schedulesRes.json();
        if (!scheduleData.success || !Array.isArray(scheduleData.data)) {
          throw new Error(
            scheduleData.message || "Invalid schedule data format received."
          );
        }

        const schedulesWithDates = scheduleData.data.map((s: any) => ({
          ...s,
          startTime: s.startTime ? new Date(s.startTime) : new Date(),
          endTime: s.endTime ? new Date(s.endTime) : new Date(),
        }));
        setSchedules(schedulesWithDates);
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : "An error occurred while loading data.";
        console.error("Error loading schedule page data:", err);
        setError(message);
        toast.error(message);
        setSchedules([]);
        setCurrentUser(null);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [router]);

  const filteredSchedules = useMemo(() => {
    const now = new Date();

    return schedules.filter((schedule) => {
      if (selectedDate) {
        if (!isSameDay(schedule.startTime, selectedDate)) {
          return false;
        }
      } else {
        if (!(schedule.endTime instanceof Date && schedule.endTime >= now)) {
          return false;
        }
      }

      if (searchTerm) {
        const lowerSearchTerm = searchTerm.toLowerCase();
        const tutorName =
          schedule.tutorStudent?.Tutor?.fullName?.toLowerCase() || "";
        const studentName =
          schedule.tutorStudent?.Student?.fullName?.toLowerCase() || "";
        if (
          schedule.tutorStudent?.Tutor &&
          !tutorName.includes(lowerSearchTerm) &&
          schedule.tutorStudent?.Student &&
          !studentName.includes(lowerSearchTerm)
        ) {
          if (
            !tutorName.includes(lowerSearchTerm) &&
            !studentName.includes(lowerSearchTerm)
          ) {
            return false;
          }
        } else if (
          !tutorName.includes(lowerSearchTerm) &&
          !studentName.includes(lowerSearchTerm)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [schedules, searchTerm, selectedDate]);

  const handleAttendanceChange = useCallback(
    async (scheduleId: string, newStatus: boolean) => {
      setIsUpdatingAttendanceMap((prev) => ({ ...prev, [scheduleId]: true }));
      try {
        const response = await fetch(`/api/attendance?id=${scheduleId}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ attendance: newStatus }),
        });
        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to update attendance");
        }
        setSchedules((prev) =>
          prev.map((s) =>
            s.id === scheduleId ? { ...s, attendance: newStatus } : s
          )
        );
        toast.success(`Attendance updated successfully.`);
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Failed to update attendance."
        );
      } finally {
        setIsUpdatingAttendanceMap((prev) => ({
          ...prev,
          [scheduleId]: false,
        }));
      }
    },
    []
  );

  const showTutorColumn = currentUser?.role !== "TUTOR";
  const showStudentColumn = currentUser?.role !== "STUDENT";

  if (isLoading) {
    return (
      <div className="container mx-auto p-4 lg:p-6 space-y-6">
        <div className="flex justify-between items-center mb-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-9 w-32" />
        </div>
        <div className="flex gap-4 mb-4">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-9 w-40" />
        </div>
        <Card>
          <CardContent className="p-0">
            <div className="p-4 space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error && !currentUser) {
    return (
      <div className="container mx-auto p-4 pt-10 text-center text-red-500">
        {error}
      </div>
    );
  }
  if (!currentUser) {
    return (
      <div className="container mx-auto p-4 pt-10 text-center text-muted-foreground">
        Please log in.
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 lg:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-semibold">Schedule</h1>
          <p className="text-muted-foreground">
            {currentUser?.role === "ADMIN"
              ? "Manage all schedules."
              : "View your assigned schedules."}
          </p>
        </div>
        {currentUser?.role === "ADMIN" && (
          <Button asChild>
            <Link href="/schedules/add">
              <PlusCircle className="mr-2 h-4 w-4" /> Add New Schedule
            </Link>
          </Button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative w-full sm:w-72">
          <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 w-full"
          />
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant={"outline"}
              className={cn(
                "w-full sm:w-[240px] justify-start text-left font-normal",
                !selectedDate && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {selectedDate ? (
                format(selectedDate, "PPP")
              ) : (
                <span>Filter by Date</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              initialFocus
            />
            {selectedDate && (
              <div className="p-2 border-t text-center">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedDate(undefined)}
                >
                  <X className="mr-1 h-3 w-3" /> Clear Filter
                </Button>
              </div>
            )}
          </PopoverContent>
        </Popover>
      </div>

      {error && !isLoading && (
        <p className="text-sm text-destructive text-center p-4 bg-destructive/10 rounded-md">
          {error}
        </p>
      )}

      {!isLoading && filteredSchedules.length === 0 && (
        <p className="text-center text-muted-foreground mt-4 italic">
          {selectedDate
            ? `No schedules found for ${format(selectedDate, "PPP")}.`
            : "No upcoming schedules found."}
        </p>
      )}

      {!isLoading && filteredSchedules.length > 0 && (
        <ScheduleComponent
          schedules={filteredSchedules}
          currentUserRole={currentUser?.role}
          currentUserId={currentUser?.id}
          showTutorColumn={showTutorColumn}
          showStudentColumn={showStudentColumn}
          onAttendanceChange={handleAttendanceChange}
          isUpdatingAttendanceMap={isUpdatingAttendanceMap}
        />
      )}
    </div>
  );
}
>>>>>>> 58f02d17244e34df9b81f9bca0bb5b59590f3669
