"use client";

import { useState, useEffect, useTransition } from "react";
import {
    Edit,
    MoreHorizontal,
    Trash,
    Loader2,
    Search,
    Eye,
} from "lucide-react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Tutor {
    id: string;
    fullName: string | null;
    phoneNumber: string | null;
    email: string;
    address: string | null;
    avatarUrl?: string | null;
    isSelected?: boolean;
    role?: string;
}

export default function TutorsTable() {
    const router = useRouter();
    const [searchTerm, setSearchTerm] = useState("");
    const [tutors, setTutors] = useState<Tutor[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isPending, startTransition] = useTransition();
    const [isAllSelected, setIsAllSelected] = useState(false);

    useEffect(() => {
        async function fetchTutors() {
            try {
                const response = await fetch("/api/users");
                if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
                const data = await response.json();
                // Filter only students
                const tutorUsers = data.users.filter(user => user.role === "TUTOR");
                setTutors(tutorUsers.map(tutor => ({ ...tutor, isSelected: false })));
            } catch (error) {
                toast.error("Failed to fetch tutors");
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

    const handleSingleDelete = async (id: string) => {
        startTransition(async () => {
            try {
                const response = await fetch(`/api/users/${id}`, {
                    method: "DELETE",
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.message || "Failed to delete tutor");
                }

                // Remove the deleted student from the list
                setTutors(tutors.filter((tutor) => tutor.id !== id));

                toast.success("Tutor deleted successfully");
            } catch (error) {
                toast.error(error instanceof Error ? error.message : "Failed to delete tutor");
            }
        });
    };

    const handleBulkDelete = async () => {
        const selectedIds = selectedTutors.map((tutor) => tutor.id);

        // Confirm before bulk deletion
        const confirmed = window.confirm(`Are you sure you want to delete ${selectedIds.length} tutors?`);

        if (confirmed) {
            startTransition(async () => {
                try {
                    const response = await fetch("/api/users/bulk-delete", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                        },
                        body: JSON.stringify({ userIds: selectedIds })
                    });

                    if (!response.ok) {
                        const errorData = await response.json();
                        throw new Error(errorData.message || "Failed to delete tutors");
                    }

                    const result = await response.json();

                    // Remove deleted students from the list
                    setTutors(tutors.filter(tutor => !tutor.isSelected));

                    // Reset selection
                    setIsAllSelected(false);

                    toast.success(`${result.deletedCount} tutors deleted successfully`);
                } catch (error) {
                    toast.error(error instanceof Error ? error.message : "Bulk deletion failed");
                }
            });
        }
    };

    const handleView = (id: string) => {
        router.push(`/tutors/${id}`);
    };

    const handleEdit = (id: string) => {
        router.push(`/tutors/${id}?edit=true`);
    };

    const handleSelectAll = () => {
        const newIsAllSelected = !isAllSelected;
        setIsAllSelected(newIsAllSelected);
        setTutors(
            tutors.map((tutor) => ({
                ...tutor,
                isSelected: newIsAllSelected,
            }))
        );
    };

    const handleIndividualSelect = (id: string) => {
        const updatedTutors = tutors.map((tutor) =>
            tutor.id === id
                ? { ...tutor, isSelected: !tutor.isSelected }
                : tutor
        );
        setTutors(updatedTutors);

        // Check if all students are selected
        const allSelected = updatedTutors.every((tutor) => tutor.isSelected);
        setIsAllSelected(allSelected);
    };

    const selectedTutors = tutors.filter((tutor) => tutor.isSelected);

    if (isLoading) {
        return <div>Loading...</div>;
    }

    return (
        <div className="space-y-4">
            {selectedTutors.length > 0 && (
                <div className="flex items-center space-x-4 p-2 bg-secondary rounded-md">
                    <span>{selectedTutors.length} sinh viên được chọn</span>
                    <Button
                        variant="destructive"
                        size="sm"
                        disabled={isPending}
                        onClick={handleBulkDelete}
                    >
                        {isPending ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                            "Xóa các giáo viên đã chọn"
                        )}
                    </Button>
                </div>
            )}

            <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Tìm kiếm giáo viên..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9 max-w-sm bg-background"
                />
            </div>
            <div className="rounded-md border bg-background shadow-sm">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[50px]">
                                <Checkbox
                                    checked={isAllSelected}
                                    onCheckedChange={handleSelectAll}
                                />
                            </TableHead>
                            <TableHead className="w-[100px]">Hình ảnh</TableHead>
                            <TableHead>Tên</TableHead>
                            <TableHead>Số điện thoại</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Địa chỉ</TableHead>
                            <TableHead className="w-[100px]">Thao tác</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredTutors.map((tutor) => (
                            <TableRow key={tutor.id}>
                                <TableCell>
                                    <Checkbox
                                        checked={tutor.isSelected}
                                        onCheckedChange={() => handleIndividualSelect(tutor.id)}
                                    />
                                </TableCell>
                                <TableCell>
                                    <div className="relative h-12 w-12 overflow-hidden rounded-md">
                                        {tutor.avatarUrl ? (
                                            <Image
                                                src={tutor.avatarUrl}
                                                alt={tutor.fullName || "Tutor Avatar"}
                                                width={50}
                                                height={50}
                                                className="object-cover rounded-md"
                                            />
                                        ) : (
                                            <Image
                                                src="https://supabase.digii.vn/storage/v1/object/public/image/default_avatar.jpeg"
                                                alt="Default Avatar"
                                                width={50}
                                                height={50}
                                                className="object-cover rounded-md"
                                            />
                                        )}
                                    </div>
                                </TableCell>

                                <TableCell className="font-medium">
                                    <Link
                                        href={`/tutors/${tutor.id}`}
                                        className="hover:underline"
                                    >
                                        {tutor.fullName}
                                    </Link>
                                </TableCell>
                                <TableCell>{tutor.phoneNumber || "N/A"}</TableCell>
                                <TableCell>{tutor.email}</TableCell>
                                <TableCell>{tutor.address || "N/A"}</TableCell>
                                <TableCell>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                                variant="ghost"
                                                className="h-8 w-8 p-0"
                                                disabled={isPending}
                                            >
                                                {isPending ? (
                                                    <Loader2 className="h-4 w-4 animate-spin" />
                                                ) : (
                                                    <MoreHorizontal className="h-4 w-4" />
                                                )}
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem onClick={() => handleView(tutor.id)}>
                                                <Eye className="mr-2 h-4 w-4" />
                                                Xem chi tiết
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleEdit(tutor.id)}>
                                                <Edit className="mr-2 h-4 w-4" />
                                                Chỉnh sửa
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                className="text-destructive"
                                                onClick={() => handleSingleDelete(tutor.id)}
                                                disabled={isPending}
                                            >
                                                <Trash className="mr-2 h-4 w-4" />
                                                Xóa
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}