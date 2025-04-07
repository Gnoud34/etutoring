"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { format, startOfDay, isSameDay } from "date-fns"; // Date functions
import {
  PlusCircle,
  Loader2,
  AlertTriangle,
  Search as SearchIcon,
  CalendarIcon,
  X,
} from "lucide-react"; // Added icons
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input"; // Import Input
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"; // Import Popover
import { Calendar } from "@/components/ui/calendar"; // Import Calendar
import { toast } from "sonner";
import ScheduleComponent, { ScheduleData } from "@/components/client/Schedule";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils"; // Import cn

// --- Types (Keep as before) ---
type UserRole = "ADMIN" | "TUTOR" | "STUDENT" | null;

interface CurrentUserData {
  id: string;
  fullName: string | null;
  email: string;
  role: UserRole;
}

// Interface ScheduleData imported from ScheduleComponent

export default function SchedulesPage() {
  const router = useRouter();
  const [schedules, setSchedules] = useState<ScheduleData[]>([]); // Original list from API
  const [currentUser, setCurrentUser] = useState<CurrentUserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // --- State for Filtering/Searching ---
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);

  // --- State for Inline Attendance ---
  const [isUpdatingAttendanceMap, setIsUpdatingAttendanceMap] = useState<{
    [key: string]: boolean;
  }>({});

  // --- Fetch Initial Data ---
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const [userRes, schedulesRes] = await Promise.all([
          fetch("/api/auth/me"),
          fetch("/api/schedules"), // Fetch all relevant schedules initially
        ]);

        // Process User Response (as before)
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

        // Process Schedules Response (as before)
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
        // Convert date strings to Date objects for easier filtering client-side
        const schedulesWithDates = scheduleData.data.map((s: ScheduleData) => ({
          ...s,
          startTime: new Date(s.startTime),
          endTime: new Date(s.endTime),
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

  // --- Filtering Logic ---
  const filteredSchedules = useMemo(() => {
    return schedules.filter((schedule) => {
      // Date Filter
      if (selectedDate && !isSameDay(schedule.startTime, selectedDate)) {
        return false;
      }
      // Search Term Filter
      if (searchTerm) {
        const lowerSearchTerm = searchTerm.toLowerCase();
        const tutorName =
          schedule.tutorStudent?.Tutor?.fullName?.toLowerCase() || "";
        const studentName =
          schedule.tutorStudent?.Student?.fullName?.toLowerCase() || "";
        if (
          !tutorName.includes(lowerSearchTerm) &&
          !studentName.includes(lowerSearchTerm)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [schedules, searchTerm, selectedDate]);

  // --- Attendance Update Handler ---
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
        // Update local state immediately for better UX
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
  ); // Empty dependency array, uses scheduleId passed in

  // Determine columns based on role (as before)
  const showTutorColumn = currentUser?.role !== "TUTOR";
  const showStudentColumn = currentUser?.role !== "STUDENT";

  // --- Render ---
  if (isLoading) {
    // Keep Skeleton UI as before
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
          {" "}
          <CardContent className="p-0">
            {" "}
            <div className="p-4 space-y-2">
              {" "}
              <Skeleton className="h-4 w-full" />{" "}
              <Skeleton className="h-4 w-full" />{" "}
              <Skeleton className="h-4 w-3/4" />{" "}
              <Skeleton className="h-4 w-full" />{" "}
              <Skeleton className="h-4 w-5/6" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>
      </div>
    );
  }

  // Keep error/no user handling as before (simplified here)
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
      {/* Header and Add Button */}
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

      {/* Filter and Search Controls */}
      <div className="flex flex-col sm:flex-row gap-4">
        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by Tutor/Student name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 w-full"
          />
        </div>
        {/* Date Filter */}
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
                <span>Filter by date</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate} // Directly update state
              initialFocus
            />
            {selectedDate && (
              <div className="p-2 border-t text-center">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedDate(undefined)}
                >
                  <X className="mr-1 h-3 w-3" /> Clear filter
                </Button>
              </div>
            )}
          </PopoverContent>
        </Popover>
      </div>

      {/* Error Display (if fetch failed but user is loaded) */}
      {error && !isLoading && (
        <p className="text-sm text-destructive text-center p-4 bg-destructive/10 rounded-md">
          {error}
        </p>
      )}

      {/* Schedule Table using Component */}
      <ScheduleComponent
        schedules={filteredSchedules} // Pass filtered list
        currentUserRole={currentUser?.role}
        currentUserId={currentUser?.id}
        showTutorColumn={showTutorColumn}
        showStudentColumn={showStudentColumn}
        onAttendanceChange={handleAttendanceChange} // Pass handler down
        isUpdatingAttendanceMap={isUpdatingAttendanceMap} // Pass loading map down
      />
    </div>
  );
}
