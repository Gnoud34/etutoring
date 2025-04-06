// "use client";

// import { useState, useEffect, useMemo } from "react";
// import { useRouter } from "next/navigation";
// import { zodResolver } from "@hookform/resolvers/zod";
// import { useForm } from "react-hook-form";
// import { z } from "zod";
// import { format } from "date-fns"; // Cần cài: npm install date-fns
// import { CalendarIcon } from "lucide-react";

// import { Button } from "@/components/ui/button";
// import {
//   Form,
//   FormControl,
//   FormDescription,
//   FormField,
//   FormItem,
//   FormLabel,
//   FormMessage,
// } from "@/components/ui/form";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { Textarea } from "@/components/ui/textarea";
// import { toast } from "sonner";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import {
//   Popover,
//   PopoverContent,
//   PopoverTrigger,
// } from "@/components/ui/popover";
// import { Calendar } from "@/components/ui/calendar"; // Đảm bảo component này đã được add từ ShadcnUI
// import { cn } from "@/lib/utils";

// // Định nghĩa kiểu dữ liệu cho TutorStudent lấy từ API
// interface TutorStudentData {
//   id: string;
//   Tutor: {
//     id: string;
//     fullName: string | null;
//     email: string;
//   };
//   Student: {
//     id: string;
//     fullName: string | null;
//     email: string;
//   };
// }

// // Định nghĩa Schema validation bằng Zod
// const formSchema = z.object({
//   tutorStudentId: z
//     .string()
//     .uuid({ message: "Vui lòng chọn một cặp Gia sư - Sinh viên." }),
//   date: z.date({ required_error: "Vui lòng chọn ngày học." }),
//   slot: z.coerce // Chuyển đổi giá trị string từ Select thành number
//     .number({ invalid_type_error: "Vui lòng chọn kíp học." })
//     .min(1, "Kíp học không hợp lệ.")
//     .max(8, "Kíp học không hợp lệ."),
//   note: z.string().max(500, "Ghi chú không được quá 500 ký tự.").optional(),
// });

// // Định nghĩa các kíp học
// const slotTimes: {
//   [key: number]: { label: string; start: string; end: string };
// } = {
//   1: { label: "Kíp 1 (07:10 - 08:40)", start: "07:10", end: "08:40" },
//   2: { label: "Kíp 2 (08:50 - 10:20)", start: "08:50", end: "10:20" },
//   3: { label: "Kíp 3 (10:30 - 12:00)", start: "10:30", end: "12:00" },
//   4: { label: "Kíp 4 (12:50 - 14:20)", start: "12:50", end: "14:20" },
//   5: { label: "Kíp 5 (14:30 - 16:00)", start: "14:30", end: "16:00" },
//   6: { label: "Kíp 6 (16:10 - 17:40)", start: "16:10", end: "17:40" },
//   7: { label: "Kíp 7 (17:50 - 19:20)", start: "17:50", end: "19:20" },
//   8: { label: "Kíp 8 (19:30 - 21:00)", start: "19:30", end: "21:00" },
// };

// export default function CreateSchedulePage() {
//   const router = useRouter();
//   const [tutorStudents, setTutorStudents] = useState<TutorStudentData[]>([]);
//   const [isLoadingTutorStudents, setIsLoadingTutorStudents] = useState(true);
//   const [bookedSlots, setBookedSlots] = useState<number[]>([]);
//   const [isLoadingSlots, setIsLoadingSlots] = useState(false);
//   const [isSubmitting, setIsSubmitting] = useState(false);

//   // --- React Hook Form Initialization ---
//   const form = useForm<z.infer<typeof formSchema>>({
//     resolver: zodResolver(formSchema),
//     defaultValues: {
//       tutorStudentId: undefined,
//       date: undefined,
//       slot: undefined,
//       note: "",
//     },
//   });

//   // Lấy giá trị hiện tại của tutorStudentId và date từ form
//   const watchedTutorStudentId = form.watch("tutorStudentId");
//   const watchedDate = form.watch("date");

//   // --- Fetch TutorStudent Pairs ---
//   useEffect(() => {
//     async function fetchTutorStudents() {
//       setIsLoadingTutorStudents(true);
//       try {
//         const response = await fetch("/api/tutorstudents"); // Sử dụng API route đã có
//         if (!response.ok) {
//           throw new Error("Failed to fetch tutor-student pairs");
//         }
//         const data = await response.json();
//         setTutorStudents(data || []); // API trả về trực tiếp mảng
//       } catch (error) {
//         console.error("Error fetching tutor students:", error);
//         toast.error("Không thể tải danh sách Gia sư - Sinh viên.");
//       } finally {
//         setIsLoadingTutorStudents(false);
//       }
//     }
//     fetchTutorStudents();
//   }, []);

//   // --- Fetch Booked Slots when TutorStudentId or Date changes ---
//   useEffect(() => {
//     // Chỉ fetch khi đã chọn cả tutorStudentId và date
//     if (watchedTutorStudentId && watchedDate) {
//       async function fetchBookedSlots() {
//         setIsLoadingSlots(true);
//         setBookedSlots([]); // Reset booked slots khi fetch mới
//         const formattedDate = format(watchedDate!, "yyyy-MM-dd"); // Sử dụng watchedDate đã được cập nhật
//         try {
//           // Gọi API mới để lấy slot đã đặt
//           const response = await fetch(
//             `/api/schedules/availability?tutorStudentId=${watchedTutorStudentId}&date=${formattedDate}`
//           );
//           if (!response.ok) {
//             // Nếu API trả lỗi 404 (không tìm thấy) nghĩa là chưa có slot nào được đặt
//             if (response.status === 404) {
//               setBookedSlots([]);
//               return; // Không cần throw error
//             }
//             throw new Error("Failed to fetch booked slots");
//           }
//           const data = await response.json();
//           setBookedSlots(data.bookedSlots || []); // API sẽ trả về { bookedSlots: [1, 3] }
//         } catch (error) {
//           console.error("Error fetching booked slots:", error);
//           // Không nên toast lỗi ở đây vì có thể là lỗi 404 (chưa có slot nào)
//           // Chỉ log lỗi ra console
//         } finally {
//           setIsLoadingSlots(false);
//         }
//       }
//       fetchBookedSlots();
//     } else {
//       // Nếu chưa chọn đủ thông tin, reset booked slots
//       setBookedSlots([]);
//     }
//     // Chú ý dependencies: chỉ chạy lại khi watchedTutorStudentId hoặc watchedDate thay đổi
//   }, [watchedTutorStudentId, watchedDate]);

//   // --- Form Submission Handler ---
//   async function onSubmit(values: z.infer<typeof formSchema>) {
//     setIsSubmitting(true);
//     const formattedDate = format(values.date, "yyyy-MM-dd");

//     const payload = {
//       tutorStudentId: values.tutorStudentId,
//       date: formattedDate,
//       slot: values.slot,
//       note: values.note || null, // Gửi null nếu note rỗng
//     };

//     console.log("Submitting payload:", payload); // Log để debug

//     try {
//       const response = await fetch("/api/schedules/add", {
//         // Gọi API đã có
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });

//       const result = await response.json();

//       if (!response.ok) {
//         throw new Error(result.message || "Tạo lịch học thất bại.");
//       }

//       toast.success(result.message || "Tạo lịch học thành công!");
//       form.reset(); // Reset form sau khi thành công
//       setBookedSlots([]); // Reset lại booked slots

//       // Optional: Điều hướng người dùng sau khi tạo thành công
//       // router.push('/schedules/list'); // Ví dụ: điều hướng đến trang danh sách lịch học
//     } catch (error) {
//       console.error("Error creating schedule:", error);
//       toast.error(
//         error instanceof Error
//           ? error.message
//           : "Đã xảy ra lỗi không mong muốn."
//       );
//     } finally {
//       setIsSubmitting(false);
//     }
//   }

//   return (
//     <Card className="max-w-2xl mx-auto mt-10">
//       <CardHeader>
//         <CardTitle>Tạo Lịch học mới</CardTitle>
//       </CardHeader>
//       <CardContent>
//         <Form {...form}>
//           <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
//             {/* TutorStudent Selection */}
//             <FormField
//               control={form.control}
//               name="tutorStudentId"
//               render={({ field }) => (
//                 <FormItem>
//                   <FormLabel>Cặp Gia sư - Sinh viên</FormLabel>
//                   <Select
//                     onValueChange={field.onChange}
//                     defaultValue={field.value}
//                     disabled={isLoadingTutorStudents || isSubmitting}
//                   >
//                     <FormControl>
//                       <SelectTrigger>
//                         <SelectValue
//                           placeholder={
//                             isLoadingTutorStudents
//                               ? "Đang tải..."
//                               : "Chọn cặp Gia sư - Sinh viên"
//                           }
//                         />
//                       </SelectTrigger>
//                     </FormControl>
//                     <SelectContent>
//                       {tutorStudents.length > 0 ? (
//                         tutorStudents.map((ts) => (
//                           <SelectItem key={ts.id} value={ts.id}>
//                             {`${ts.Tutor?.fullName || "N/A"} - ${
//                               ts.Student?.fullName || "N/A"
//                             }`}
//                           </SelectItem>
//                         ))
//                       ) : (
//                         <SelectItem value="no-data" disabled>
//                           Không có dữ liệu
//                         </SelectItem>
//                       )}
//                     </SelectContent>
//                   </Select>
//                   <FormMessage />
//                 </FormItem>
//               )}
//             />

//             {/* Date Selection */}
//             <FormField
//               control={form.control}
//               name="date"
//               render={({ field }) => (
//                 <FormItem className="flex flex-col">
//                   <FormLabel>Ngày học</FormLabel>
//                   <Popover>
//                     <PopoverTrigger asChild>
//                       <FormControl>
//                         <Button
//                           variant={"outline"}
//                           className={cn(
//                             "w-full pl-3 text-left font-normal",
//                             !field.value && "text-muted-foreground"
//                           )}
//                           disabled={isSubmitting}
//                         >
//                           {field.value ? (
//                             format(field.value, "PPP") // Định dạng ngày hiển thị (e.g., Apr 6, 2025)
//                           ) : (
//                             <span>Chọn ngày</span>
//                           )}
//                           <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
//                         </Button>
//                       </FormControl>
//                     </PopoverTrigger>
//                     <PopoverContent className="w-auto p-0" align="start">
//                       <Calendar
//                         mode="single"
//                         selected={field.value}
//                         onSelect={field.onChange}
//                         disabled={
//                           (date) =>
//                             date < new Date(new Date().setHours(0, 0, 0, 0)) ||
//                             isSubmitting // Không cho chọn ngày quá khứ
//                         }
//                         initialFocus
//                       />
//                     </PopoverContent>
//                   </Popover>
//                   <FormMessage />
//                 </FormItem>
//               )}
//             />

//             {/* Slot Selection */}
//             <FormField
//               control={form.control}
//               name="slot"
//               render={({ field }) => (
//                 <FormItem>
//                   <FormLabel>Kíp học</FormLabel>
//                   <Select
//                     onValueChange={field.onChange} // field.onChange sẽ tự xử lý giá trị string
//                     defaultValue={field.value?.toString()} // Chuyển number sang string cho defaultValue
//                     disabled={
//                       !watchedTutorStudentId ||
//                       !watchedDate ||
//                       isLoadingSlots ||
//                       isSubmitting
//                     } // Disable nếu chưa chọn cặp hoặc ngày, hoặc đang tải slot
//                   >
//                     <FormControl>
//                       <SelectTrigger>
//                         <SelectValue
//                           placeholder={
//                             !watchedTutorStudentId || !watchedDate
//                               ? "Vui lòng chọn Cặp và Ngày trước"
//                               : isLoadingSlots
//                               ? "Đang kiểm tra lịch trống..."
//                               : "Chọn kíp học"
//                           }
//                         />
//                       </SelectTrigger>
//                     </FormControl>
//                     <SelectContent>
//                       {Object.entries(slotTimes).map(
//                         ([slotNumber, slotDetail]) => {
//                           const slotNum = parseInt(slotNumber, 10);
//                           const isBooked = bookedSlots.includes(slotNum);
//                           return (
//                             <SelectItem
//                               key={slotNum}
//                               value={slotNumber} // Value của SelectItem là string
//                               disabled={isBooked || isSubmitting}
//                             >
//                               {slotDetail.label}{" "}
//                               {isBooked ? "(Đã có lịch)" : ""}
//                             </SelectItem>
//                           );
//                         }
//                       )}
//                     </SelectContent>
//                   </Select>
//                   {!watchedTutorStudentId ||
//                     (!watchedDate && (
//                       <FormDescription>
//                         Chọn cặp Gia sư - Sinh viên và Ngày để xem các kíp học
//                         còn trống.
//                       </FormDescription>
//                     ))}
//                   <FormMessage />
//                 </FormItem>
//               )}
//             />

//             {/* Note Textarea */}
//             <FormField
//               control={form.control}
//               name="note"
//               render={({ field }) => (
//                 <FormItem>
//                   <FormLabel>Ghi chú (tùy chọn)</FormLabel>
//                   <FormControl>
//                     <Textarea
//                       placeholder="Thêm ghi chú cho buổi học..."
//                       className="resize-none"
//                       {...field}
//                       disabled={isSubmitting}
//                     />
//                   </FormControl>
//                   <FormMessage />
//                 </FormItem>
//               )}
//             />

//             <Button
//               type="submit"
//               disabled={isLoadingSlots || isSubmitting}
//               className="w-full"
//             >
//               {isSubmitting ? "Đang tạo lịch..." : "Tạo Lịch học"}
//             </Button>
//           </form>
//         </Form>
//       </CardContent>
//     </Card>
//   );
// }

//

"use client";

// --- Imports ---
import { useState, useEffect } from "react";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import { vi } from "date-fns/locale"; // Locale Tiếng Việt
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  CircleSlash,
  CheckCircle,
  Link as LinkIcon,
  RefreshCw,
  User,
  GraduationCap,
} from "lucide-react"; // Icons

// --- Định nghĩa kiểu dữ liệu Schedule ---
interface ScheduleData {
  id: string;
  startTime: string; // Chuỗi ISO 8601
  endTime: string; // Chuỗi ISO 8601
  attendance: boolean | null;
  note: string | null;
  meetingUrl: string | null;
  createdAt: string; // Chuỗi ISO 8601
  tutorStudentId: string;
  tutorStudent: {
    Tutor: { fullName: string | null; id: string };
    Student: { fullName: string | null; id: string };
  };
}

// --- Hàm helper lấy Slot từ startTime ---
const getSlotFromStartTime = (startTimeISO: string): number | null => {
  // Định nghĩa các khung giờ slot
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
  try {
    // Parse chuỗi ISO thành đối tượng Date
    const date = parseISO(startTimeISO);
    // Lấy giờ và phút (lưu ý múi giờ)
    const hours = date.getHours();
    const minutes = date.getMinutes();
    // Tạo chuỗi HH:mm để so sánh
    const timeString = `${String(hours).padStart(2, "0")}:${String(
      minutes
    ).padStart(2, "0")}`;
    // Tìm slot khớp với thời gian bắt đầu
    for (const slot in slotTimes) {
      if (slotTimes[slot].start === timeString) {
        return parseInt(slot, 10);
      }
    }
    return null; // Không tìm thấy
  } catch (e) {
    console.error("Error parsing date for slot:", e);
    return null; // Trả về null nếu có lỗi parse date
  }
};

// --- Component Page chính ---
export default function SchedulesPage() {
  // --- States ---
  const [schedules, setSchedules] = useState<ScheduleData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdatingAttendance, setIsUpdatingAttendance] = useState<
    string | null
  >(null); // Lưu ID schedule đang cập nhật

  // --- Fetch dữ liệu Schedules ---
  const fetchSchedules = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/schedules"); // API lấy danh sách schedules
      if (!response.ok) {
        throw new Error("Không thể tải danh sách lịch học");
      }
      const data: ScheduleData[] = await response.json();
      setSchedules(data || []); // Cập nhật state
    } catch (error) {
      console.error("Lỗi khi tải lịch học:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Lỗi không xác định khi tải lịch học."
      );
    } finally {
      setIsLoading(false); // Kết thúc loading
    }
  };

  // --- useEffect để fetch dữ liệu khi component mount ---
  useEffect(() => {
    fetchSchedules();
  }, []); // Mảng rỗng đảm bảo chỉ chạy 1 lần

  // --- Hàm xử lý cập nhật điểm danh ---
  const handleUpdateAttendance = async (
    scheduleId: string,
    newAttendance: boolean
  ) => {
    setIsUpdatingAttendance(scheduleId); // Đánh dấu đang cập nhật
    try {
      const response = await fetch("/api/schedules/attendance", {
        // API cập nhật điểm danh
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scheduleId, attendance: newAttendance }), // Gửi ID và trạng thái mới
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Cập nhật điểm danh thất bại.");
      }

      // Cập nhật state local để UI thay đổi ngay
      setSchedules((prevSchedules) =>
        prevSchedules.map((schedule) =>
          schedule.id === scheduleId
            ? { ...schedule, attendance: newAttendance } // Cập nhật trạng thái attendance
            : schedule
        )
      );
      toast.success("Điểm danh thành công!"); // Thông báo thành công
    } catch (error) {
      console.error("Lỗi cập nhật điểm danh:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Lỗi không xác định khi cập nhật điểm danh."
      );
    } finally {
      setIsUpdatingAttendance(null); // Bỏ đánh dấu đang cập nhật
    }
  };

  // --- Hàm render trạng thái và nút điểm danh ---
  const renderAttendance = (schedule: ScheduleData) => {
    const isUpdating = isUpdatingAttendance === schedule.id; // Kiểm tra có đang cập nhật schedule này không

    // Hiển thị Badge nếu đã điểm danh
    if (schedule.attendance === true) {
      return (
        <Badge
          variant="success"
          className="flex items-center justify-center gap-1 whitespace-nowrap"
        >
          <CheckCircle size={14} /> Có mặt
        </Badge>
      );
    }
    if (schedule.attendance === false) {
      return (
        <Badge
          variant="destructive"
          className="flex items-center justify-center gap-1 whitespace-nowrap"
        >
          <CircleSlash size={14} /> Vắng mặt
        </Badge>
      );
    }

    // Hiển thị nút nếu chưa điểm danh (null)
    return (
      <div className="flex gap-1 justify-center">
        {" "}
        {/* Căn giữa các nút */}
        <Button
          size="xs"
          variant="outline"
          className="h-7 px-2 text-xs bg-green-100 hover:bg-green-200 text-green-800 border-green-300 whitespace-nowrap" // Style nút "Có mặt"
          onClick={() => handleUpdateAttendance(schedule.id, true)} // Gọi hàm cập nhật với giá trị true
          disabled={isUpdating} // Disable nếu đang cập nhật
        >
          {/* Hiển thị icon loading hoặc check */}
          {isUpdating ? (
            <RefreshCw size={14} className="animate-spin mr-1" />
          ) : (
            <CheckCircle size={14} className="mr-1" />
          )}
          Có mặt
        </Button>
        <Button
          size="xs"
          variant="outline"
          className="h-7 px-2 text-xs bg-red-100 hover:bg-red-200 text-red-800 border-red-300 whitespace-nowrap" // Style nút "Vắng mặt"
          onClick={() => handleUpdateAttendance(schedule.id, false)} // Gọi hàm cập nhật với giá trị false
          disabled={isUpdating} // Disable nếu đang cập nhật
        >
          {/* Hiển thị icon loading hoặc slash */}
          {isUpdating ? (
            <RefreshCw size={14} className="animate-spin mr-1" />
          ) : (
            <CircleSlash size={14} className="mr-1" />
          )}
          Vắng mặt
        </Button>
      </div>
    );
  };

  // --- Render JSX của component ---
  return (
    <div className="container mx-auto py-10">
      <Card>
        {/* Header của Card: Tiêu đề và nút Tạo mới */}
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-2xl font-bold">
            Quản lý Lịch học ({schedules.length}){" "}
            {/* Hiển thị số lượng lịch học */}
          </CardTitle>
          {/* Nút dạng Link để chuyển đến trang tạo mới */}
          <Button asChild>
            <Link href="/schedules/add">Tạo Lịch học mới</Link>
          </Button>
        </CardHeader>

        {/* Nội dung của Card: Bảng lịch học */}
        <CardContent>
          {/* Trạng thái Loading */}
          {isLoading ? (
            <div className="text-center py-10">
              Đang tải danh sách lịch học...
            </div>
          ) : /* Trạng thái không có dữ liệu */
          schedules.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">
              Chưa có lịch học nào được tạo.
            </div>
          ) : (
            /* Hiển thị bảng khi có dữ liệu */
            <div className="rounded-md border">
              <Table>
                {/* Header của bảng */}
                <TableHeader>
                  {/* Dòng header: Đảm bảo không có khoảng trắng thừa */}
                  <TableRow>
                    <TableHead>Gia sư</TableHead>
                    <TableHead>Sinh viên</TableHead>
                    <TableHead>Ngày</TableHead>
                    <TableHead>Kíp học</TableHead>
                    <TableHead>Ghi chú</TableHead>
                    <TableHead>Link học</TableHead>
                    <TableHead className="text-center w-[180px]">
                      Điểm danh
                    </TableHead>
                    {/* Tăng độ rộng cột */}
                  </TableRow>
                </TableHeader>

                {/* Body của bảng: Lặp qua danh sách schedules */}
                <TableBody>
                  {schedules.map((schedule) => {
                    // Chuẩn bị dữ liệu cho mỗi dòng
                    const slot = getSlotFromStartTime(schedule.startTime);
                    const formattedDate = schedule.startTime
                      ? format(parseISO(schedule.startTime), "dd/MM/yyyy", {
                          locale: vi,
                        })
                      : "N/A";

                    // Render mỗi dòng: Đảm bảo không có khoảng trắng thừa
                    return (
                      <TableRow key={schedule.id}>
                        <TableCell className="font-medium whitespace-nowrap">
                          <div className="flex items-center gap-1">
                            <User size={14} />{" "}
                            {schedule.tutorStudent?.Tutor?.fullName ?? "N/A"}{" "}
                            {/* Sử dụng ?? để xử lý null/undefined */}
                          </div>
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          <div className="flex items-center gap-1">
                            <GraduationCap size={14} />{" "}
                            {schedule.tutorStudent?.Student?.fullName ?? "N/A"}
                          </div>
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          {formattedDate}
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          {slot ? `Kíp ${slot}` : "N/A"}
                        </TableCell>
                        <TableCell
                          className="max-w-[150px] truncate"
                          title={schedule.note ?? ""}
                        >
                          {schedule.note || "-"}
                        </TableCell>
                        <TableCell>
                          {/* Nút mở link học */}
                          {schedule.meetingUrl ? (
                            <Button
                              variant="outline"
                              size="xs"
                              asChild
                              className="h-7 px-2 text-xs"
                            >
                              <a
                                href={schedule.meetingUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <LinkIcon size={14} className="mr-1" /> Mở link
                              </a>
                            </Button>
                          ) : (
                            // Hiển thị nếu không có link
                            <span className="text-xs text-muted-foreground">
                              Chưa có
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-center">
                          {/* Render phần điểm danh */}
                          {renderAttendance(schedule)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
