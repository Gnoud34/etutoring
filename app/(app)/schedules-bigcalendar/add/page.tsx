"use client"; // Rất quan trọng!

// --- Tất cả các import cần thiết ---
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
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
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";

// --- Định nghĩa các kiểu và hằng số ---
interface TutorStudentData {
  id: string;
  Tutor: { id: string; fullName: string | null; email: string };
  Student: { id: string; fullName: string | null; email: string };
}

const formSchema = z.object({
  tutorStudentId: z
    .string()
    .uuid({ message: "Vui lòng chọn một cặp Gia sư - Sinh viên." }),
  date: z.date({ required_error: "Vui lòng chọn ngày học." }),
  slot: z.coerce
    .number({ invalid_type_error: "Vui lòng chọn kíp học." })
    .min(1, "Kíp học không hợp lệ.")
    .max(8, "Kíp học không hợp lệ."),
  note: z.string().max(500, "Ghi chú không được quá 500 ký tự.").optional(),
});

const slotTimes: {
  [key: number]: { label: string; start: string; end: string };
} = {
  1: { label: "Kíp 1 (07:10 - 08:40)", start: "07:10", end: "08:40" },
  2: { label: "Kíp 2 (08:50 - 10:20)", start: "08:50", end: "10:20" },
  3: { label: "Kíp 3 (10:30 - 12:00)", start: "10:30", end: "12:00" },
  4: { label: "Kíp 4 (12:50 - 14:20)", start: "12:50", end: "14:20" },
  5: { label: "Kíp 5 (14:30 - 16:00)", start: "14:30", end: "16:00" },
  6: { label: "Kíp 6 (16:10 - 17:40)", start: "16:10", end: "17:40" },
  7: { label: "Kíp 7 (17:50 - 19:20)", start: "17:50", end: "19:20" },
  8: { label: "Kíp 8 (19:30 - 21:00)", start: "19:30", end: "21:00" },
};

// --- Component Page ---
export default function AddSchedulePage() {
  const router = useRouter();
  const [tutorStudents, setTutorStudents] = useState<TutorStudentData[]>([]);
  const [isLoadingTutorStudents, setIsLoadingTutorStudents] = useState(true);
  const [bookedSlots, setBookedSlots] = useState<number[]>([]);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      tutorStudentId: undefined,
      date: undefined,
      slot: undefined,
      note: "",
    },
  });

  const watchedTutorStudentId = form.watch("tutorStudentId");
  const watchedDate = form.watch("date");

  // Fetch TutorStudent Pairs
  useEffect(() => {
    async function fetchTutorStudents() {
      setIsLoadingTutorStudents(true);
      try {
        const response = await fetch("/api/tutorstudents");
        if (!response.ok)
          throw new Error("Failed to fetch tutor-student pairs");
        const data = await response.json();
        setTutorStudents(data || []);
      } catch (error) {
        console.error("Error fetching tutor students:", error);
        toast.error("Không thể tải danh sách Gia sư - Sinh viên.");
      } finally {
        setIsLoadingTutorStudents(false);
      }
    }
    fetchTutorStudents();
  }, []);

  // Fetch Booked Slots
  useEffect(() => {
    if (watchedTutorStudentId && watchedDate) {
      async function fetchBookedSlots() {
        setIsLoadingSlots(true);
        setBookedSlots([]);
        const formattedDate = format(watchedDate!, "yyyy-MM-dd");
        try {
          const response = await fetch(
            `/api/schedules/availability?tutorStudentId=${watchedTutorStudentId}&date=${formattedDate}`
          );
          if (!response.ok && response.status !== 404)
            throw new Error("Failed to fetch booked slots");
          if (response.ok) {
            const data = await response.json();
            setBookedSlots(data.bookedSlots || []);
          } else {
            setBookedSlots([]);
          }
        } catch (error) {
          console.error("Error fetching booked slots:", error);
          // Không toast lỗi ở đây vì lỗi có thể do chưa có slot nào (404)
        } finally {
          setIsLoadingSlots(false);
        }
      }
      fetchBookedSlots();
    } else {
      setBookedSlots([]); // Reset nếu chưa chọn đủ
    }
  }, [watchedTutorStudentId, watchedDate]);

  // Form Submission Handler
  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    const formattedDate = format(values.date, "yyyy-MM-dd");
    const payload = {
      tutorStudentId: values.tutorStudentId,
      date: formattedDate,
      slot: values.slot,
      note: values.note || null,
    };

    console.log("Submitting payload:", payload); // Log để kiểm tra

    try {
      const response = await fetch("/api/schedules/add", {
        // Gọi API add schedule
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || "Tạo lịch học thất bại.");
      toast.success(result.message || "Tạo lịch học thành công!");
      form.reset(); // Reset form
      setBookedSlots([]); // Reset slot đã đặt
      // Điều hướng về trang danh sách sau khi tạo thành công
      router.push("/schedules");
      router.refresh(); // Optional: Yêu cầu Next.js làm mới dữ liệu trang trước đó
    } catch (error) {
      console.error("Error creating schedule:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Đã xảy ra lỗi không mong muốn."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  // --- Render Logic ---
  return (
    <Card className="max-w-2xl mx-auto mt-10">
      <CardHeader>
        <CardTitle>Tạo Lịch học mới</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* TutorStudent Selection */}
            <FormField
              control={form.control}
              name="tutorStudentId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Cặp Gia sư - Sinh viên</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    disabled={isLoadingTutorStudents || isSubmitting}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue
                          placeholder={
                            isLoadingTutorStudents
                              ? "Đang tải..."
                              : "Chọn cặp Gia sư - Sinh viên"
                          }
                        />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {tutorStudents.length > 0 ? (
                        tutorStudents.map((ts) => (
                          <SelectItem key={ts.id} value={ts.id}>
                            {`${ts.Tutor?.fullName || "N/A"} - ${
                              ts.Student?.fullName || "N/A"
                            }`}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="no-data" disabled>
                          Không có dữ liệu
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Date Selection */}
            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Ngày học</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-full pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                          disabled={isSubmitting}
                        >
                          {field.value ? (
                            format(field.value, "PPP") // Định dạng thân thiện
                          ) : (
                            <span>Chọn ngày</span>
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
                        disabled={
                          (date) =>
                            date < new Date(new Date().setHours(0, 0, 0, 0)) ||
                            isSubmitting // Không cho chọn ngày quá khứ
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Slot Selection */}
            <FormField
              control={form.control}
              name="slot"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Kíp học</FormLabel>
                  <Select
                    onValueChange={field.onChange} // Gửi giá trị string
                    defaultValue={field.value?.toString()} // Chuyển đổi sang string cho defaultValue
                    disabled={
                      !watchedTutorStudentId ||
                      !watchedDate ||
                      isLoadingSlots ||
                      isSubmitting
                    }
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue
                          placeholder={
                            !watchedTutorStudentId || !watchedDate
                              ? "Vui lòng chọn Cặp và Ngày trước"
                              : isLoadingSlots
                              ? "Đang kiểm tra lịch trống..."
                              : "Chọn kíp học"
                          }
                        />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {Object.entries(slotTimes).map(
                        ([slotNumber, slotDetail]) => {
                          const slotNum = parseInt(slotNumber, 10);
                          const isBooked = bookedSlots.includes(slotNum);
                          return (
                            <SelectItem
                              key={slotNum}
                              value={slotNumber} // Giá trị là string
                              disabled={isBooked || isSubmitting}
                            >
                              {slotDetail.label}{" "}
                              {isBooked ? "(Đã có lịch)" : ""}
                            </SelectItem>
                          );
                        }
                      )}
                    </SelectContent>
                  </Select>
                  {!watchedTutorStudentId ||
                    (!watchedDate && (
                      <FormDescription>
                        Chọn cặp Gia sư - Sinh viên và Ngày để xem các kíp học
                        còn trống.
                      </FormDescription>
                    ))}
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Note Textarea */}
            <FormField
              control={form.control}
              name="note"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ghi chú (tùy chọn)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Thêm ghi chú cho buổi học..."
                      className="resize-none"
                      {...field}
                      value={field.value ?? ""} // Đảm bảo giá trị không phải null/undefined
                      disabled={isSubmitting}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              disabled={isLoadingSlots || isSubmitting}
              className="w-full"
            >
              {isSubmitting ? "Đang tạo..." : "Tạo Lịch học"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
