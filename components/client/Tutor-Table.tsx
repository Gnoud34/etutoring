"use client";

import { useState, useEffect } from "react";
import { Loader2, Search, Users } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import Image from "next/image";

const DEFAULT_AVATAR =
  "https://supabase.digii.vn/storage/v1/object/public/image/default_avatar.jpeg";

interface StudentInfo {
  id: string;
  fullName: string | null;
  avatarUrl?: string | null;
  email?: string;
}

interface Tutor {
  id: string;
  fullName: string | null;
  gender: string | null;
  dateOfBirth: string | Date | null;
  phoneNumber: string | null;
  email: string;
  address: string | null;
  createdAt: string | Date;
  avatarUrl?: string | null;
  role?: string;
  students: StudentInfo[];
}

export default function TutorsTable() {
  const [searchTerm, setSearchTerm] = useState("");
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchTutors() {
      setIsLoading(true);
      try {
        const response = await fetch("/api/tutors");
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to fetch tutors");
        }
        const tutorUsers = result.data as Tutor[];
        setTutors(tutorUsers);
      } catch (error) {
        console.error("Failed to fetch tutors:", error);
        toast.error(
          error instanceof Error ? error.message : "Could not load tutor list."
        );
      } finally {
        setIsLoading(false);
      }
    }
    fetchTutors();
  }, []);

  const filteredTutors = tutors.filter(
    (tutor) =>
      tutor.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tutor.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tutor.phoneNumber?.includes(searchTerm)
  );

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        <p className="ml-2">Loading tutor list...</p>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tutor List</CardTitle>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search tutors..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 w-full"
            />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {filteredTutors.length === 0 && !isLoading && (
          <div className="text-center py-10 text-muted-foreground">
            No matching tutors found.
          </div>
        )}
        {filteredTutors.length > 0 && (
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6 font-bold">Avatar</TableHead>
                  <TableHead className="pl-6 font-bold">Name</TableHead>
                  <TableHead className="hidden lg:table-cell font-bold">
                    Gender
                  </TableHead>
                  <TableHead className="hidden md:table-cell  font-bold">
                    Date of Birth
                  </TableHead>
                  <TableHead className="hidden sm:table-cell font-bold">
                    Phone
                  </TableHead>
                  <TableHead className="font-bold">Email</TableHead>
                  <TableHead className="hidden md:table-cell font-bold">
                    Address
                  </TableHead>
                  <TableHead className="hidden xl:table-cell text-center font-bold">
                    Students
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTutors.map((tutor) => (
                  <TableRow key={tutor.id}>
                    <TableCell className="pl-4 py-1">
                      <div className="relative h-10 w-10">
                        <Image
                          src={tutor.avatarUrl || DEFAULT_AVATAR}
                          alt={tutor.fullName || "Tutor Avatar"}
                          fill
                          sizes="40px"
                          className="rounded-md object-cover border"
                        />
                      </div>
                    </TableCell>
                    <TableCell className="font-bold pl-6 text-primary">
                      <Link
                        href={`/tutors/${tutor.id}`}
                        className="hover:underline hover:text-primary"
                      >
                        {tutor.fullName}
                      </Link>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      {tutor.gender}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {tutor.dateOfBirth
                        ? typeof tutor.dateOfBirth === "string"
                          ? tutor.dateOfBirth
                          : tutor.dateOfBirth instanceof Date
                          ? tutor.dateOfBirth.toLocaleDateString()
                          : new Date(tutor.dateOfBirth).toLocaleDateString()
                        : "N/A"}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <a
                        href={`tel:${tutor.phoneNumber}`}
                        className="hover:underline text-primary"
                      >
                        {tutor.phoneNumber}
                      </a>
                    </TableCell>
                    <TableCell>
                      <a
                        href={`tel:${tutor.email}`}
                        className="hover:underline text-primary"
                      >
                        {tutor.email}
                      </a>
                    </TableCell>
                    <TableCell className="hidden md:table-cell max-w-[180px] truncate">
                      {tutor.address}
                    </TableCell>
                    <TableCell className="hidden xl:table-cell text-center">
                      <HoverCard>
                        <HoverCardTrigger className="inline-block cursor-pointer">
                          <Badge
                            variant="secondary"
                            className="flex items-center justify-center gap-1 w-fit mx-auto px-2.5 py-0.5"
                          >
                            <Users className="h-3 w-3" />
                            {tutor.students?.length ?? 0}
                          </Badge>
                        </HoverCardTrigger>
                        <HoverCardContent
                          className="w-auto p-3"
                          side="top"
                          align="start"
                        >
                          <div className="text-sm font-medium mb-2 border-b pb-1">
                            Assigned Students ({tutor.students?.length ?? 0}):
                          </div>
                          {tutor.students && tutor.students.length > 0 ? (
                            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                              {tutor.students.map((student) =>
                                student ? (
                                  <div
                                    key={student.id}
                                    className="flex items-center gap-2 text-xs p-1 rounded hover:bg-muted/50"
                                  >
                                    <div className="relative h-8 w-8 shrink-0">
                                      <Image
                                        src={
                                          student.avatarUrl || DEFAULT_AVATAR
                                        }
                                        alt={student.fullName || "Student"}
                                        fill
                                        sizes="32px"
                                        className="rounded-full object-cover border"
                                      />
                                    </div>
                                    <div className="flex flex-col items-start">
                                      <span className="font-medium truncate max-w-[150px]">
                                        {student.fullName || "N/A"}
                                      </span>
                                      {student.email && (
                                        <span className="text-muted-foreground truncate max-w-[150px]">
                                          {student.email}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                ) : null
                              )}
                            </div>
                          ) : (
                            <p className="text-xs text-muted-foreground italic text-center py-2">
                              No students assigned.
                            </p>
                          )}
                        </HoverCardContent>
                      </HoverCard>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
