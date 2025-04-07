// "use client";

// import React from "react";
// import { useRouter } from "next/navigation";
// import Link from "next/link";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";
// import { Badge } from "@/components/ui/badge";
// import { Button } from "@/components/ui/button";
// import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
// import {
//   Info,
//   Video,
//   ExternalLink,
//   Check,
//   X,
//   Loader2,
//   ChevronDown,
// } from "lucide-react";
// import { cn } from "@/lib/utils";
// import {
//   Popover,
//   PopoverContent,
//   PopoverTrigger,
// } from "@/components/ui/popover";
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuTrigger,
// } from "@/components/ui/dropdown-menu";

// // --- Types (Ensure these match your actual data structure) ---
// type UserRole = "ADMIN" | "TUTOR" | "STUDENT" | null;

// interface UserInfo {
//   id: string;
//   fullName: string | null;
//   avatarUrl?: string | null;
// }

// export interface ScheduleData {
//   id: string;
//   startTime: string | Date;
//   endTime: string | Date;
//   attendance: boolean | null;
//   note: string | null;
//   meetingUrl: string | null;
//   tutorStudent: {
//     id: string;
//     Tutor: UserInfo | null;
//     Student: UserInfo | null;
//   } | null;
// }

// export interface ScheduleComponentProps {
//   schedules: ScheduleData[];
//   showTutorColumn?: boolean;
//   showStudentColumn?: boolean;
//   maxItems?: number;
//   className?: string;
//   currentUserRole?: UserRole;
//   currentUserId?: string | null;
//   onAttendanceChange?: (
//     scheduleId: string,
//     newStatus: boolean
//   ) => Promise<void>;
//   isUpdatingAttendanceMap?: { [key: string]: boolean };
// }

// // --- Helper Functions ---
// const getInitials = (name: string | null | undefined): string => {
//   if (!name) return "?";
//   const names = name.trim().split(" ");
//   if (names.length === 1) return names[0][0]?.toUpperCase() || "?";
//   return (
//     (names[0][0]?.toUpperCase() || "") +
//     (names[names.length - 1][0]?.toUpperCase() || "")
//   );
// };

// // Simplified renderDetail for fallback - relies on default text color
// const renderText = (
//   value: string | number | null | undefined,
//   fallback = "N/A"
// ): React.ReactNode => {
//   if (value === null || value === undefined || value === "") {
//     // Use standard muted foreground color from theme
//     return (
//       <span className="text-xs text-muted-foreground italic">{fallback}</span>
//     );
//   }
//   // Render value directly, inheriting color
//   return value;
// };

// const formatDateTime = (dateTime: string | Date | null | undefined): string => {
//   if (!dateTime) return "N/A";
//   try {
//     return new Date(dateTime).toLocaleString("en-GB", {
//       // Use English locale for consistency
//       day: "2-digit",
//       month: "2-digit",
//       year: "numeric",
//       hour: "2-digit",
//       minute: "2-digit",
//     });
//   } catch (e) {
//     return "Invalid Date";
//   }
// };

// // --- Component ---
// const ScheduleComponent: React.FC<ScheduleComponentProps> = ({
//   schedules,
//   showTutorColumn = true,
//   showStudentColumn = true,
//   maxItems,
//   className,
//   currentUserRole,
//   currentUserId,
//   onAttendanceChange,
//   isUpdatingAttendanceMap = {},
// }) => {
//   const router = useRouter();

//   const schedulesToDisplay = maxItems
//     ? schedules.slice(0, maxItems)
//     : schedules;

//   const handleViewDetails = (scheduleId: string) => {
//     router.push(`/schedules/${scheduleId}`);
//   };

//   // Helper to get display properties for attendance status
//   const getAttendanceDisplay = (
//     status: boolean | null
//   ): {
//     text: string;
//     variant: "success" | "destructive" | "outline";
//     className?: string;
//   } => {
//     if (status === true)
//       return {
//         text: "Present",
//         variant: "success",
//         className:
//           "text-success-foreground border-green-300 dark:border-green-700",
//       }; // Example contrast class
//     if (status === false)
//       return {
//         text: "Absent",
//         variant: "destructive",
//         className:
//           "text-destructive-foreground border-red-300 dark:border-red-700",
//       };
//     return {
//       text: "N/A",
//       variant: "outline",
//       className: "text-muted-foreground",
//     };
//   };

//   if (!schedules || schedules.length === 0) {
//     return (
//       <div
//         className={cn(
//           "text-center py-10 text-muted-foreground italic",
//           className
//         )}
//       >
//         No schedules available.
//       </div>
//     );
//   }

//   return (
//     <div className={cn("rounded-md border overflow-hidden", className)}>
//       <Table>
//         <TableHeader>
//           <TableRow>
//             {showTutorColumn && (
//               <TableHead className="pl-4 w-[200px]">Tutor</TableHead>
//             )}
//             {showStudentColumn && (
//               <TableHead className="pl-2 w-[200px]">Student</TableHead>
//             )}
//             <TableHead>Start Time</TableHead>
//             <TableHead>End Time</TableHead>
//             <TableHead className="hidden md:table-cell">Note</TableHead>
//             <TableHead className="text-center w-[120px]">Attendance</TableHead>
//             <TableHead className="text-center w-[80px]">Meeting</TableHead>
//             <TableHead className="text-right pr-4 w-[80px]">Details</TableHead>
//           </TableRow>
//         </TableHeader>
//         <TableBody>
//           {schedulesToDisplay.map((schedule) => {
//             const tutor = schedule.tutorStudent?.Tutor;
//             const student = schedule.tutorStudent?.Student;
//             const isLoading = isUpdatingAttendanceMap[schedule.id] ?? false;

//             const canMarkAttendance = !!(
//               currentUserRole &&
//               currentUserId &&
//               tutor &&
//               (currentUserRole === "ADMIN" ||
//                 (currentUserRole === "TUTOR" && currentUserId === tutor.id)) &&
//               onAttendanceChange
//             );

//             const attendanceInfo = getAttendanceDisplay(schedule.attendance);

//             return (
//               <TableRow key={schedule.id} className="text-sm">
//                 {/* Tutor */}
//                 {showTutorColumn && (
//                   <TableCell className="font-medium py-2 pl-4">
//                     {tutor ? (
//                       <Link
//                         href={`/tutors/${tutor.id}`}
//                         className="flex items-center gap-2 hover:underline hover:text-primary"
//                       >
//                         <Avatar className="h-7 w-7 border text-xs">
//                           {tutor.avatarUrl && (
//                             <AvatarImage
//                               src={tutor.avatarUrl}
//                               alt={tutor.fullName ?? "T"}
//                             />
//                           )}
//                           <AvatarFallback className="text-xs">
//                             {getInitials(tutor.fullName)}
//                           </AvatarFallback>
//                         </Avatar>
//                         {/* Render name directly, relies on theme text color */}
//                         <span className="truncate">
//                           {renderText(tutor.fullName)}
//                         </span>
//                       </Link>
//                     ) : (
//                       renderText(null)
//                     )}
//                   </TableCell>
//                 )}
//                 {/* Student */}
//                 {showStudentColumn && (
//                   <TableCell className="font-medium py-2 pl-2">
//                     {student ? (
//                       <Link
//                         href={`/students/${student.id}`}
//                         className="flex items-center gap-2 hover:underline hover:text-primary"
//                       >
//                         <Avatar className="h-7 w-7 border text-xs">
//                           {student.avatarUrl && (
//                             <AvatarImage
//                               src={student.avatarUrl}
//                               alt={student.fullName ?? "S"}
//                             />
//                           )}
//                           <AvatarFallback className="text-xs">
//                             {getInitials(student.fullName)}
//                           </AvatarFallback>
//                         </Avatar>
//                         {/* Render name directly, relies on theme text color */}
//                         <span className="truncate">
//                           {renderText(student.fullName)}
//                         </span>
//                       </Link>
//                     ) : (
//                       renderText(null)
//                     )}
//                   </TableCell>
//                 )}
//                 {/* Times */}
//                 <TableCell className="py-2">
//                   {formatDateTime(schedule.startTime)}
//                 </TableCell>
//                 <TableCell className="py-2">
//                   {formatDateTime(schedule.endTime)}
//                 </TableCell>
//                 {/* Note */}
//                 <TableCell className="hidden md:table-cell max-w-[150px] truncate py-2">
//                   {schedule.note ? (
//                     <Popover>
//                       {/* Use span, relies on theme color */}
//                       <PopoverTrigger className="hover:underline cursor-pointer text-left">
//                         {renderText(schedule.note)}
//                       </PopoverTrigger>
//                       <PopoverContent className="text-sm w-60" side="top">
//                         {schedule.note}
//                       </PopoverContent>
//                     </Popover>
//                   ) : (
//                     renderText(null)
//                   )}
//                 </TableCell>
//                 {/* Attendance */}
//                 <TableCell className="text-center py-1">
//                   {canMarkAttendance ? (
//                     <DropdownMenu>
//                       <DropdownMenuTrigger asChild disabled={isLoading}>
//                         <Button
//                           variant={attendanceInfo.variant} // Use variant for base style
//                           size="sm"
//                           className={cn(
//                             "h-7 px-2 text-xs w-[90px] justify-between",
//                             attendanceInfo.className // Apply specific contrast class if needed
//                           )}
//                         >
//                           {isLoading ? (
//                             <Loader2 className="h-4 w-4 animate-spin mx-auto" />
//                           ) : (
//                             <>
//                               <span>{attendanceInfo.text}</span>
//                               <ChevronDown className="h-3 w-3 ml-1 opacity-50" />
//                             </>
//                           )}
//                         </Button>
//                       </DropdownMenuTrigger>
//                       <DropdownMenuContent align="center">
//                         <DropdownMenuItem
//                           onSelect={() => onAttendanceChange(schedule.id, true)}
//                           disabled={isLoading || schedule.attendance === true}
//                           className="focus:bg-green-100/50 focus:text-green-700"
//                         >
//                           <Check className="mr-2 h-4 w-4 text-green-600" />
//                           <span>Present</span>
//                         </DropdownMenuItem>
//                         <DropdownMenuItem
//                           onSelect={() =>
//                             onAttendanceChange(schedule.id, false)
//                           }
//                           disabled={isLoading || schedule.attendance === false}
//                           className="focus:bg-red-100/50 focus:text-red-700"
//                         >
//                           <X className="mr-2 h-4 w-4 text-red-600" />
//                           <span>Absent</span>
//                         </DropdownMenuItem>
//                       </DropdownMenuContent>
//                     </DropdownMenu>
//                   ) : (
//                     <Badge
//                       variant={attendanceInfo.variant}
//                       className={cn("text-xs", attendanceInfo.className)}
//                     >
//                       {attendanceInfo.text}
//                     </Badge>
//                   )}
//                 </TableCell>
//                 {/* Meeting */}
//                 <TableCell className="text-center py-2">
//                   {schedule.meetingUrl ? (
//                     <Button
//                       variant="ghost"
//                       size="icon"
//                       className="h-8 w-8"
//                       asChild
//                     >
//                       <a
//                         href={schedule.meetingUrl}
//                         target="_blank"
//                         rel="noopener noreferrer"
//                         title="Open Meeting Link"
//                       >
//                         <Video className="h-4 w-4 text-blue-500 hover:text-blue-700" />
//                       </a>
//                     </Button>
//                   ) : (
//                     <span title="No meeting link">
//                       <Video className="h-4 w-4 text-muted-foreground/30 mx-auto" />
//                     </span>
//                   )}
//                 </TableCell>
//                 {/* Details */}
//                 <TableCell className="text-right py-2 pr-4">
//                   <Button
//                     variant="outline"
//                     size="sm"
//                     onClick={() => handleViewDetails(schedule.id)}
//                     title="View Details"
//                   >
//                     <Info className="h-4 w-4" />
//                   </Button>
//                 </TableCell>
//               </TableRow>
//             );
//           })}
//         </TableBody>
//       </Table>
//     </div>
//   );
// };

// export default ScheduleComponent;

"use client";

import React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Info,
  Video,
  ExternalLink,
  Check,
  X,
  Loader2,
  ChevronDown,
} from "lucide-react";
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

// --- Types (Ensure these match your actual data structure) ---
type UserRole = "ADMIN" | "TUTOR" | "STUDENT" | null;

interface UserInfo {
  id: string;
  fullName: string | null;
  avatarUrl?: string | null;
}

export interface ScheduleData {
  id: string;
  startTime: string | Date; // Allow both string and Date
  endTime: string | Date; // Allow both string and Date
  attendance: boolean | null;
  note: string | null;
  meetingUrl: string | null;
  tutorStudent: {
    id: string;
    Tutor: UserInfo | null;
    Student: UserInfo | null;
  } | null;
  createdAt?: string | Date | null; // Optional, added based on usage in homepage
}

export interface ScheduleComponentProps {
  schedules: ScheduleData[];
  showTutorColumn?: boolean;
  showStudentColumn?: boolean;
  maxItems?: number;
  className?: string;
  currentUserRole?: UserRole;
  currentUserId?: string | null;
  onAttendanceChange?: (
    scheduleId: string,
    newStatus: boolean
  ) => Promise<void>;
  isUpdatingAttendanceMap?: { [key: string]: boolean };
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

// Simplified renderDetail for fallback - relies on default text color
const renderText = (
  value: string | number | null | undefined,
  fallback = "N/A"
): React.ReactNode => {
  if (value === null || value === undefined || value === "") {
    // Use standard muted foreground color from theme
    return (
      <span className="text-xs text-muted-foreground italic">{fallback}</span>
    );
  }
  // Render value directly, inheriting color
  return value;
};

const formatDateTime = (dateTime: string | Date | null | undefined): string => {
  if (!dateTime) return "N/A";
  try {
    const dateObj =
      typeof dateTime === "string" ? new Date(dateTime) : dateTime;
    if (isNaN(dateObj.getTime())) {
      return "Invalid Date";
    }
    return dateObj.toLocaleString("en-GB", {
      // Use English locale for consistency DD/MM/YYYY HH:MM
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false, // Use 24-hour format for clarity if needed
    });
  } catch (e) {
    console.error("Error formatting date:", dateTime, e);
    return "Invalid Date";
  }
};

// --- Component ---
const ScheduleComponent: React.FC<ScheduleComponentProps> = ({
  schedules,
  showTutorColumn = true,
  showStudentColumn = true,
  maxItems,
  className,
  currentUserRole,
  currentUserId,
  onAttendanceChange,
  isUpdatingAttendanceMap = {},
}) => {
  const router = useRouter();

  const schedulesToDisplay = maxItems
    ? schedules.slice(0, maxItems)
    : schedules;

  const handleViewDetails = (scheduleId: string) => {
    router.push(`/schedules/${scheduleId}`);
  };

  // Helper to get display properties for attendance status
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
          "text-success-foreground border-green-300 dark:border-green-700", // Example contrast class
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

  if (!schedules || schedules.length === 0) {
    return (
      <div
        className={cn(
          "text-center py-10 text-muted-foreground italic",
          className // Apply className here too for consistency
        )}
      >
        No schedules available.
      </div>
    );
  }

  return (
    // Apply className to the wrapper div
    <div className={cn("rounded-md border overflow-hidden", className)}>
      <Table>
        <TableHeader>
          {/* FIXED: Removed whitespace between children of TableRow */}
          <TableRow>
            {showTutorColumn && (
              <TableHead className="pl-4 w-[200px]">Tutor</TableHead>
            )}
            {showStudentColumn && (
              <TableHead className="pl-2 w-[200px]">Student</TableHead>
            )}
            <TableHead>Start Time</TableHead>
            <TableHead>End Time</TableHead>
            <TableHead className="hidden md:table-cell">Note</TableHead>
            <TableHead className="text-center w-[120px]">Attendance</TableHead>
            <TableHead className="text-center w-[80px]">Meeting</TableHead>
            <TableHead className="text-right pr-4 w-[80px]">Details</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {schedulesToDisplay.map((schedule) => {
            const tutor = schedule.tutorStudent?.Tutor;
            const student = schedule.tutorStudent?.Student;
            const isLoading = isUpdatingAttendanceMap[schedule.id] ?? false;

            const canMarkAttendance = !!(
              (
                currentUserRole &&
                currentUserId &&
                tutor && // Ensure tutor exists to check ID
                (currentUserRole === "ADMIN" ||
                  (currentUserRole === "TUTOR" &&
                    currentUserId === tutor.id)) &&
                onAttendanceChange
              ) // Check if the handler function is provided
            );

            const attendanceInfo = getAttendanceDisplay(schedule.attendance);

            return (
              <TableRow key={schedule.id} className="text-sm">
                {/* Tutor */}
                {showTutorColumn && (
                  <TableCell className="font-medium py-2 pl-4">
                    {tutor ? (
                      <Link
                        href={`/tutors/${tutor.id}`}
                        className="flex items-center gap-2 hover:underline hover:text-primary"
                        title={tutor.fullName ?? "View Tutor"}
                      >
                        <Avatar className="h-7 w-7 border text-xs">
                          {tutor.avatarUrl && (
                            <AvatarImage
                              src={tutor.avatarUrl}
                              alt={tutor.fullName ?? "T"}
                            />
                          )}
                          <AvatarFallback className="text-xs">
                            {getInitials(tutor.fullName)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="truncate">
                          {renderText(tutor.fullName)}
                        </span>
                      </Link>
                    ) : (
                      renderText(null) // Render N/A if tutor is null
                    )}
                  </TableCell>
                )}
                {/* Student */}
                {showStudentColumn && (
                  <TableCell className="font-medium py-2 pl-2">
                    {student ? (
                      <Link
                        href={`/students/${student.id}`}
                        className="flex items-center gap-2 hover:underline hover:text-primary"
                        title={student.fullName ?? "View Student"}
                      >
                        <Avatar className="h-7 w-7 border text-xs">
                          {student.avatarUrl && (
                            <AvatarImage
                              src={student.avatarUrl}
                              alt={student.fullName ?? "S"}
                            />
                          )}
                          <AvatarFallback className="text-xs">
                            {getInitials(student.fullName)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="truncate">
                          {renderText(student.fullName)}
                        </span>
                      </Link>
                    ) : (
                      renderText(null) // Render N/A if student is null
                    )}
                  </TableCell>
                )}
                {/* Times */}
                <TableCell className="py-2">
                  {formatDateTime(schedule.startTime)}
                </TableCell>
                <TableCell className="py-2">
                  {formatDateTime(schedule.endTime)}
                </TableCell>
                {/* Note */}
                <TableCell className="hidden md:table-cell max-w-[150px] truncate py-2">
                  {schedule.note ? (
                    <Popover>
                      <PopoverTrigger className="hover:underline cursor-pointer text-left w-full truncate">
                        {/* Render note directly, popover shows full */}
                        {schedule.note}
                      </PopoverTrigger>
                      <PopoverContent
                        className="text-sm w-60 break-words"
                        side="top"
                        align="start"
                      >
                        {schedule.note}
                      </PopoverContent>
                    </Popover>
                  ) : (
                    renderText(null) // Render N/A if note is null/empty
                  )}
                </TableCell>
                {/* Attendance */}
                <TableCell className="text-center py-1">
                  {canMarkAttendance && onAttendanceChange ? ( // Ensure handler exists
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild disabled={isLoading}>
                        <Button
                          variant={attendanceInfo.variant}
                          size="sm"
                          className={cn(
                            "h-7 px-2 text-xs w-[90px] justify-between",
                            attendanceInfo.className
                          )}
                        >
                          {isLoading ? (
                            <Loader2 className="h-4 w-4 animate-spin mx-auto" />
                          ) : (
                            <>
                              <span>{attendanceInfo.text}</span>
                              <ChevronDown className="h-3 w-3 ml-1 opacity-50" />
                            </>
                          )}
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="center">
                        <DropdownMenuItem
                          onSelect={() => onAttendanceChange(schedule.id, true)} // Call handler
                          disabled={isLoading || schedule.attendance === true}
                          className="focus:bg-green-100/50 focus:text-green-700"
                        >
                          <Check className="mr-2 h-4 w-4 text-green-600" />
                          <span>Present</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onSelect={() =>
                            onAttendanceChange(schedule.id, false)
                          } // Call handler
                          disabled={isLoading || schedule.attendance === false}
                          className="focus:bg-red-100/50 focus:text-red-700"
                        >
                          <X className="mr-2 h-4 w-4 text-red-600" />
                          <span>Absent</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  ) : (
                    // Display static badge if cannot mark attendance
                    <Badge
                      variant={attendanceInfo.variant}
                      className={cn("text-xs", attendanceInfo.className)}
                    >
                      {attendanceInfo.text}
                    </Badge>
                  )}
                </TableCell>
                {/* Meeting */}
                <TableCell className="text-center py-2">
                  {schedule.meetingUrl ? (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      asChild
                    >
                      <a
                        href={schedule.meetingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Open Meeting Link"
                      >
                        <Video className="h-4 w-4 text-blue-500 hover:text-blue-700" />
                      </a>
                    </Button>
                  ) : (
                    <span title="No meeting link">
                      <Video className="h-4 w-4 text-muted-foreground/30 mx-auto" />
                    </span>
                  )}
                </TableCell>
                {/* Details */}
                <TableCell className="text-right py-2 pr-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleViewDetails(schedule.id)}
                    title="View Details"
                    className="h-8 px-2" // Consistent height/padding
                  >
                    <Info className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
};

export default ScheduleComponent;
