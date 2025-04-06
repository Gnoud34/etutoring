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
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";

interface StudentInfo {
  id: string;
  fullName: string | null;
  avatarUrl?: string | null;
  email?: string;
}

interface Tutor {
  id: string;
  fullName: string | null;
  phoneNumber: string | null;
  email: string;
  address: string | null;
  avatarUrl?: string | null;
  role?: string;
  gender: string | null;
  dateOfBirth: string | null;
  createdAt: string | Date;
  students: StudentInfo[];
}

const getInitials = (name: string | null | undefined) => {
  if (!name) return "?";
  const names = name.trim().split(" ");
  if (names.length === 1) return names[0][0]?.toUpperCase() || "?";
  return (
    (names[0][0]?.toUpperCase() || "") +
    (names[names.length - 1][0]?.toUpperCase() || "")
  );
};

const renderDetail = (
  value: string | number | null | undefined,
  fallback = "N/A" // Using N/A as default fallback
) => {
  if (value === null || value === undefined || value === "") {
    return (
      <span className="italic text-xs text-muted-foreground">{fallback}</span>
    );
  }
  return value;
};

export default function TutorsTable() {
  const router = useRouter();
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
                  <TableHead className="pl-6">Avatar</TableHead>
                  <TableHead className="pl-6">Name</TableHead>
                  <TableHead className="hidden lg:table-cell">Gender</TableHead>
                  <TableHead className="hidden sm:table-cell">
                    Phone Number
                  </TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead className="hidden xl:table-cell text-center">
                    Students
                  </TableHead>
                  <TableHead className="hidden md:table-cell">
                    Address
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTutors.map((tutor) => (
                  <TableRow key={tutor.id}>
                    <TableCell className="pl-6">
                      <Avatar className="h-10 w-10 border">
                        <AvatarImage
                          src={tutor.avatarUrl ?? undefined}
                          alt={tutor.fullName ?? "Tutor"}
                        />
                        <AvatarFallback>
                          {getInitials(tutor.fullName)}
                        </AvatarFallback>
                      </Avatar>
                    </TableCell>
                    <TableCell className="font-medium pl-6">
                      <Link
                        href={`/tutors/${tutor.id}`}
                        className="hover:underline hover:text-primary"
                      >
                        {renderDetail(tutor.fullName, "Not updated")}
                      </Link>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      {renderDetail(tutor.gender)}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      {renderDetail(tutor.phoneNumber)}
                    </TableCell>
                    <TableCell>{tutor.email}</TableCell>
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
                        <HoverCardContent className="w-80" side="top">
                          <div className="flex flex-col space-y-2">
                            <h4 className="text-sm font-semibold mb-2 border-b pb-2">
                              Students ({tutor.students?.length ?? 0})
                            </h4>
                            {tutor.students && tutor.students.length > 0 ? (
                              <div className="max-h-60 overflow-y-auto space-y-2 pr-2">
                                {tutor.students.map((student) => (
                                  <div
                                    key={student.id}
                                    className="flex items-center space-x-2 p-1.5 rounded hover:bg-muted/50"
                                  >
                                    <Avatar className="h-6 w-6 border text-xs">
                                      {student.avatarUrl && (
                                        <AvatarImage
                                          src={student.avatarUrl}
                                          alt={student.fullName ?? "Student"}
                                        />
                                      )}
                                      <AvatarFallback className="text-xs">
                                        {getInitials(student.fullName)}
                                      </AvatarFallback>
                                    </Avatar>
                                    <span className="text-xs text-muted-foreground">
                                      {renderDetail(
                                        student.fullName,
                                        "No name"
                                      )}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-xs text-muted-foreground italic text-center py-2">
                                No students assigned.
                              </p>
                            )}
                          </div>
                        </HoverCardContent>
                      </HoverCard>
                    </TableCell>
                    <TableCell className="hidden md:table-cell max-w-[180px] truncate">
                      {renderDetail(tutor.address)}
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
