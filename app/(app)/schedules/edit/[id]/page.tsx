"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format, isSameDay } from "date-fns"; // Import isSameDay
import { cn } from "@/lib/utils";
import {
  CalendarIcon,
  Loader2,
  AlertTriangle,
  ArrowLeft,
  User,
  GraduationCap,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Form,
  FormControl, // Keep for Select/Textarea
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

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
}
interface ScheduleDetailData {
  id: string;
  startTime: string | Date;
  endTime: string | Date;
  note: string | null;
  tutorStudent: {
    id: string;
    Tutor: UserInfo | null;
    Student: UserInfo | null;
  } | null;
}

// --- Slot Times & Constants ---
const slotTimes: { [key: number]: { start: string; end: string } } = {
  1: { start: "07:10", end: "08:40" },
  2: { start: "08:50", end: "10:20" },
  3: { start: "10:30", end: "12:00" },
  4: { start: "12:50", end: "14:20" },
  5: { start: "14:30", end: "16:00" },
  6: { start: "16:10", end: "17:40" },
  7: { start: "17:50", end: "19:20" },
  8: { start: "19:30", end: "21:00" },
};
const HANOI_TIMEZONE_OFFSET = "+07:00";

// --- Zod Schema ---
const editScheduleSchema = z
  .object({
    date: z.date().optional(),
    slot: z.coerce.number().int().min(1).max(8).optional(),
    note: z.string().max(500).nullable().optional(),
  })
  .partial()
  .superRefine((data, ctx) => {
    if ((data.date && !data.slot) || (!data.date && data.slot)) {
      if (!data.date)
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Date is required when slot is provided.",
          path: ["date"],
        });
      if (!data.slot)
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Slot is required when date is provided.",
          path: ["slot"],
        });
    }
  })
  .refine(
    (data) =>
      data.date !== undefined ||
      data.slot !== undefined ||
      data.note !== undefined,
    {
      message:
        "At least one field (note, or date and slot together) must be provided for update.",
    }
  );

// --- Helper Functions ---
const findSlotFromStartTime = (
  startTime: Date | string | null | undefined
): number | undefined => {
  if (!startTime) return undefined;
  try {
    const dateObj = new Date(startTime);
    const hours = dateObj.getHours().toString().padStart(2, "0");
    const minutes = dateObj.getMinutes().toString().padStart(2, "0");
    const timeString = `${hours}:${minutes}`;
    for (const [slotNum, times] of Object.entries(slotTimes)) {
      if (times.start === timeString) {
        return parseInt(slotNum, 10);
      }
    }
  } catch {
    return undefined;
  }
  return undefined;
};
const getInitials = (name: string | null | undefined): string => {
  if (!name) return "?";
  const names = name.trim().split(" ");
  if (names.length === 1) return names[0][0]?.toUpperCase() || "?";
  return (
    (names[0][0]?.toUpperCase() || "") +
    (names[names.length - 1][0]?.toUpperCase() || "")
  );
};

// --- Component ---
export default function EditSchedulePage() {
  const params = useParams();
  const router = useRouter();
  const scheduleId = Array.isArray(params.id) ? params.id[0] : params.id;

  const [schedule, setSchedule] = useState<ScheduleDetailData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  const form = useForm<z.infer<typeof editScheduleSchema>>({
    resolver: zodResolver(editScheduleSchema),
    defaultValues: { date: undefined, slot: undefined, note: "" },
  });

  const selectedDate = form.watch("date");

  const loadData = useCallback(async () => {
    if (!scheduleId) {
      setError("Invalid Schedule ID.");
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const userRes = await fetch("/api/auth/me");
      if (!userRes.ok) {
        if (userRes.status === 401) router.push("/login");
        throw new Error("Authentication required.");
      }
      const userData: CurrentUserData = await userRes.json();
      if (userData.role !== "ADMIN") {
        setIsAdmin(false);
        throw new Error("Access Denied: Only Admins can edit schedules.");
      }
      setIsAdmin(true);
      const scheduleRes = await fetch(`/api/schedules?id=${scheduleId}`);
      if (!scheduleRes.ok) {
        if (scheduleRes.status === 404) throw new Error("Schedule not found.");
        throw new Error("Failed to fetch schedule data.");
      }
      const scheduleResult = await scheduleRes.json();
      if (!scheduleResult.success || !scheduleResult.data) {
        if (
          scheduleRes.status === 404 ||
          scheduleResult.message?.toLowerCase().includes("not found")
        )
          throw new Error("Schedule not found.");
        throw new Error(scheduleResult.message || "Invalid schedule data.");
      }
      const fetchedSchedule: ScheduleDetailData = scheduleResult.data;
      setSchedule(fetchedSchedule);
      form.reset({
        date: fetchedSchedule.startTime
          ? new Date(fetchedSchedule.startTime)
          : undefined,
        slot: findSlotFromStartTime(fetchedSchedule.startTime),
        note: fetchedSchedule.note ?? "",
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to load data.";
      console.error("Error loading edit schedule page:", err);
      setError(message);
      toast.error(message);
      if (message.includes("Access Denied")) setIsAdmin(false);
      setSchedule(null);
    } finally {
      setIsLoading(false);
    }
  }, [scheduleId, router, form]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onSubmit = async (values: z.infer<typeof editScheduleSchema>) => {
    if (!scheduleId) return;
    const dirtyFields = form.formState.dirtyFields;
    const dataToSubmit: { date?: string; slot?: number; note?: string | null } =
      {};
    let changedFieldsCount = 0;

    if (dirtyFields.date || dirtyFields.slot) {
      if (!values.date || !values.slot) {
        toast.error(
          "Both Date and Slot must be selected to change the schedule time."
        );
        if (!values.date)
          form.setError("date", { message: "Date is required." });
        if (!values.slot)
          form.setError("slot", { message: "Slot is required." });
        return;
      }
      try {
        const slotInfo = slotTimes[values.slot];
        const formattedDate = format(values.date, "yyyy-MM-dd");
        const endTimeISO = `${formattedDate}T${slotInfo.end}:00${HANOI_TIMEZONE_OFFSET}`;
        const newEndTime = new Date(endTimeISO);
        if (isNaN(newEndTime.getTime())) {
          throw new Error("Could not calculate valid end time.");
        }
        const now = new Date();
        if (newEndTime <= now) {
          toast.error("The selected schedule end time must be in the future.");
          form.setError("date", { message: "End time must be in the future." });
          form.setError("slot", { message: "End time must be in the future." });
          return;
        }
        dataToSubmit.date = formattedDate;
        dataToSubmit.slot = values.slot;
        changedFieldsCount++;
      } catch (dateError) {
        console.error("Error calculating new end time:", dateError);
        toast.error("Invalid date/slot combination.");
        form.setError("date", { message: "Invalid date/slot." });
        form.setError("slot", { message: "Invalid date/slot." });
        return;
      }
    }
    if (dirtyFields.note) {
      dataToSubmit.note = values.note === "" ? null : values.note;
      changedFieldsCount++;
    }
    if (changedFieldsCount === 0) {
      toast.info("No changes detected to submit.");
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      const response = await fetch(`/api/schedules/edit?id=${scheduleId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dataToSubmit),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        if (response.status === 400 && result.errors) {
          Object.entries(result.errors).forEach(([field, messages]) => {
            if (Array.isArray(messages) && messages.length > 0) {
              form.setError(field as keyof typeof editScheduleSchema.shape, {
                type: "manual",
                message: messages[0],
              });
            }
          });
          throw new Error(result.message || "Validation failed.");
        } else if (response.status === 409) {
          form.setError("slot", {
            type: "manual",
            message: result.message || "Slot conflict",
          });
          throw new Error(result.message || "Schedule conflict detected.");
        }
        throw new Error(
          result.message || `Failed to update schedule (${response.status})`
        );
      }
      toast.success("Schedule updated successfully!");
      router.push(`/schedules/${scheduleId}`);
      router.refresh();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "An error occurred.";
      console.error("Error submitting update:", err);
      setError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- Render Logic ---

  if (isLoading || isAdmin === null) {
    // Skeleton UI
    return (
      <div className="container mx-auto p-4 lg:p-6 space-y-6">
        <Skeleton className="h-9 w-20 mb-4" />
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-4 w-3/4" />
            <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t mt-4">
              <Skeleton className="h-6 w-1/3" />
              <Skeleton className="h-6 w-1/3" />
            </div>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-10 w-24" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isAdmin === false) {
    // Access Denied UI
    return (
      <div className="container mx-auto p-4 lg:p-6">
        <Card className="max-w-lg mx-auto mt-10 border-destructive bg-destructive/10">
          <CardHeader className="items-center text-center">
            <AlertTriangle className="h-10 w-10 text-destructive mb-2" />
            <CardTitle className="text-destructive">Access Denied</CardTitle>
            <CardDescription className="text-destructive/90">
              {error || "You do not have permission to access this page."}
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button variant="outline" onClick={() => router.back()}>
              <ArrowLeft className="mr-2 h-4 w-4" /> Go Back
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error && !schedule) {
    // Error loading data UI
    return (
      <div className="container mx-auto p-4 flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        <div className="text-center bg-destructive/10 border border-destructive/30 rounded-lg p-6 max-w-md">
          <h2 className="text-xl font-semibold text-destructive mb-3">
            Error Loading Data
          </h2>
          <p className="text-destructive/90 mb-6">{error}</p>
          <Button
            variant="outline"
            onClick={loadData}
            className="flex items-center gap-2 mx-auto"
          >
            Retry Load
          </Button>
          <Button variant="link" onClick={() => router.back()} className="mt-2">
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  if (!schedule) {
    // Not Found UI
    return (
      <div className="container mx-auto p-4 flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        <div className="text-center">
          <p className="text-xl font-semibold text-muted-foreground mb-6">
            Schedule not found or could not be loaded.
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

  const tutor = schedule?.tutorStudent?.Tutor;
  const student = schedule?.tutorStudent?.Student;

  // --- Main Form Render ---
  return (
    <div className="container mx-auto p-4 lg:p-6 space-y-6">
      <Button
        variant="outline"
        size="sm"
        onClick={() => router.push(`/schedules/${scheduleId}`)}
        className="mb-4 inline-flex items-center gap-1.5"
      >
        <ArrowLeft size={14} /> Cancel Edit
      </Button>

      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Edit Schedule</CardTitle>
          <CardDescription>
            Modify the date, time slot, or note. Changing time will generate a
            new meeting link.
          </CardDescription>
          <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t mt-4">
            <div className="flex items-center gap-2 text-sm">
              {" "}
              <User className="h-4 w-4 text-muted-foreground" />{" "}
              <span className="text-muted-foreground">Tutor:</span>{" "}
              <span className="font-medium">{tutor?.fullName ?? "N/A"}</span>{" "}
            </div>
            <div className="flex items-center gap-2 text-sm">
              {" "}
              <GraduationCap className="h-4 w-4 text-muted-foreground" />{" "}
              <span className="text-muted-foreground">Student:</span>{" "}
              <span className="font-medium">{student?.fullName ?? "N/A"}</span>{" "}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Display general submission error if any AND form validation passed */}
          {error && form.formState.isValid && (
            <p className="text-sm text-destructive mb-4 text-center">{error}</p>
          )}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Date Selection Field */}
              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>New Date (Optional)</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        {/* No FormControl wrapper needed here */}
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-[240px] pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>Pick a date</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) =>
                            date < new Date(new Date().setHours(0, 0, 0, 0))
                          }
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormDescription>
                      Leave blank to keep original date.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Slot Selection Field */}
              <FormField
                control={form.control}
                name="slot"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>New Time Slot (Optional)</FormLabel>
                    <Select
                      onValueChange={(value) =>
                        field.onChange(value ? Number(value) : undefined)
                      }
                      value={field.value?.toString()}
                      disabled={!selectedDate}
                    >
                      <FormControl>
                        <SelectTrigger className="w-[240px]">
                          <SelectValue
                            placeholder={
                              !selectedDate
                                ? "Select date first"
                                : "Select new slot"
                            }
                          />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Object.entries(slotTimes).map(
                          ([slotNumStr, times]) => {
                            const slotNum = parseInt(slotNumStr, 10);
                            let isSlotDisabled = false;
                            const currentTime = new Date();
                            if (
                              selectedDate &&
                              isSameDay(selectedDate, currentTime)
                            ) {
                              try {
                                const [hours, minutes] = times.start
                                  .split(":")
                                  .map(Number);
                                const slotStartTime = new Date(selectedDate);
                                slotStartTime.setHours(hours, minutes, 0, 0);
                                if (slotStartTime <= currentTime) {
                                  isSlotDisabled = true;
                                }
                              } catch (e) {
                                console.error("Error calculating slot time", e);
                              }
                            }
                            return (
                              <SelectItem
                                key={slotNum}
                                value={slotNumStr}
                                disabled={isSlotDisabled}
                                className={cn(
                                  isSlotDisabled && "text-muted-foreground/60"
                                )}
                              >
                                {" "}
                                Slot {slotNum} ({times.start} - {times.end}){" "}
                                {isSlotDisabled ? "(Passed)" : ""}{" "}
                              </SelectItem>
                            );
                          }
                        )}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Leave blank to keep original slot. Requires date if
                      changed.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Note Input Field */}
              <FormField
                control={form.control}
                name="note"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Note</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Update notes for this schedule..."
                        className="resize-none"
                        {...field}
                        value={field.value ?? ""}
                        onChange={(e) =>
                          field.onChange(
                            e.target.value === "" ? null : e.target.value
                          )
                        }
                      />
                    </FormControl>
                    <FormDescription>Max 500 characters.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={isSubmitting || !form.formState.isDirty}
              >
                {isSubmitting && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Save Changes
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
