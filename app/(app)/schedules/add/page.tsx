"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { CalendarIcon, Loader2, AlertTriangle, ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Form,
  FormControl,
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

interface TutorStudentPair {
  id: string;
  tutorId: string;
  studentId: string;
  tutorName: string | null;
  studentName: string | null;
}

type UserRole = "ADMIN" | "TUTOR" | "STUDENT" | null;

interface CurrentUserData {
  id: string;
  role: UserRole;
}

const formSchema = z.object({
  tutorStudentId: z
    .string()
    .uuid({ message: "Please select a Tutor-Student pair." }),
  date: z.date({ required_error: "Please select a date." }),
  slot: z.coerce
    .number({ invalid_type_error: "Please select a slot." })
    .int()
    .min(1)
    .max(8),
  note: z.string().max(500, "Note cannot exceed 500 characters.").optional(),
});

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

export default function AddSchedulePage() {
  const router = useRouter();
  const [tutorStudentPairs, setTutorStudentPairs] = useState<
    TutorStudentPair[]
  >([]);
  const [isLoadingPairs, setIsLoadingPairs] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null); // null = checking, false = not admin, true = admin

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      tutorStudentId: "",
      date: undefined,
      slot: undefined,
      note: "",
    },
  });

  useEffect(() => {
    const checkAdminAndFetchPairs = async () => {
      setIsLoadingPairs(true);
      setError(null);
      try {
        const userRes = await fetch("/api/auth/me");
        if (!userRes.ok) {
          if (userRes.status === 401) router.push("/login");
          throw new Error("Failed to fetch user data.");
        }
        const userData: CurrentUserData = await userRes.json();
        if (userData.role !== "ADMIN") {
          setIsAdmin(false);
          setError("Access Denied: Only Admins can create schedules.");
          toast.error("Access Denied: Only Admins can create schedules.");
          setIsLoadingPairs(false);
          return;
        }
        setIsAdmin(true);

        const pairsRes = await fetch("/api/tutorstudents");
        if (!pairsRes.ok) {
          throw new Error("Failed to fetch Tutor-Student pairs.");
        }

        const pairsData: any[] = await pairsRes.json();

        const formattedPairs: TutorStudentPair[] = pairsData.map((pair) => ({
          id: pair.id,
          tutorId: pair.tutorId,
          studentId: pair.studentId,
          tutorName: pair.Tutor?.fullName ?? "Unknown Tutor",
          studentName: pair.Student?.fullName ?? "Unknown Student",
        }));

        setTutorStudentPairs(formattedPairs);
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Failed to load initial data.";
        console.error("Error in AddSchedulePage useEffect:", err);
        setError(message);
        toast.error(message);
      } finally {
        setIsLoadingPairs(false);
      }
    };

    checkAdminAndFetchPairs();
  }, [router]);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsSubmitting(true);
    setError(null);

    try {
      const formattedDate = format(values.date, "yyyy-MM-dd");

      const apiPayload = {
        tutorStudentId: values.tutorStudentId,
        date: formattedDate,
        slot: values.slot,
        note: values.note || null,
      };

      const response = await fetch("/api/schedules/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(apiPayload),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        if (response.status === 400 && result.errors) {
          Object.entries(result.errors).forEach(([field, messages]) => {
            if (Array.isArray(messages) && messages.length > 0) {
              form.setError(field as keyof typeof formSchema.shape, {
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
          result.message || `Failed to create schedule (${response.status})`
        );
      }

      toast.success("Schedule created successfully!");
      form.reset();
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "An error occurred during submission.";
      console.error("Error submitting schedule:", err);
      setError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isAdmin === null || (isAdmin === true && isLoadingPairs)) {
    return (
      <div className="container mx-auto p-4 lg:p-6 space-y-6">
        <Skeleton className="h-8 w-1/4 mb-4" />
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-4 w-1/2" />
          </CardHeader>
          <CardContent className="space-y-6">
            <Skeleton className="h-10 w-full" />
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

  return (
    <div className="container mx-auto p-4 lg:p-6 space-y-6">
      <Button
        variant="outline"
        size="sm"
        onClick={() => router.back()}
        className="mb-4 inline-flex items-center gap-1.5"
      >
        <ArrowLeft size={14} /> Back to Schedules
      </Button>

      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Create New Schedule</CardTitle>
          <CardDescription>
            Select Tutor-Student pair, date, time slot, and add notes.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && !isLoadingPairs && (
            <p className="text-sm text-destructive mb-4 text-center p-4 bg-destructive/10 rounded-md">
              {error}
            </p>
          )}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="tutorStudentId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tutor - Student Pair *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      disabled={
                        isLoadingPairs || tutorStudentPairs.length === 0
                      }
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue
                            placeholder={
                              isLoadingPairs
                                ? "Loading pairs..."
                                : "Select a pair"
                            }
                          />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {tutorStudentPairs.map((pair) => (
                          <SelectItem key={pair.id} value={pair.id}>
                            {pair.tutorName} - {pair.studentName}
                          </SelectItem>
                        ))}
                        {tutorStudentPairs.length === 0 && !isLoadingPairs && (
                          <div className="p-4 text-center text-sm text-muted-foreground">
                            No pairs found.
                          </div>
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Date *</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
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
                        </FormControl>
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
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="slot"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Time Slot *</FormLabel>
                    <Select
                      onValueChange={(value) => field.onChange(Number(value))}
                      defaultValue={field.value?.toString()}
                    >
                      <FormControl>
                        <SelectTrigger className="w-[240px]">
                          <SelectValue placeholder="Select a time slot" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Object.entries(slotTimes).map(([slotNum, times]) => (
                          <SelectItem key={slotNum} value={slotNum}>
                            Slot {slotNum} ({times.start} - {times.end})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Select the teaching slot (Hanoi Timezone).
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="note"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Note (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Add any notes for this schedule..."
                        className="resize-none"
                        {...field}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormDescription>Max 500 characters.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                disabled={
                  isSubmitting ||
                  isLoadingPairs ||
                  tutorStudentPairs.length === 0
                }
              >
                {isSubmitting && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Create Schedule
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
