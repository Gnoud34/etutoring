// "use client";
// import { useEffect, useState } from "react";

// export default function DocumentPage() {
//   const [documents, setDocuments] = useState([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     fetch("/api/documents")
//       .then((res) => res.json())
//       .then((data) => {
//         setDocuments(data);
//         setLoading(false);
//       })
//       .catch((err) => {
//         console.error("Error fetching blogs:", err);
//         setLoading(false);
//       });
//   }, []);

//   if (loading) return <p>Loading...</p>;

//   return (
//     <div>
//       <h1>Documents</h1>
//       <pre>{JSON.stringify(documents, null, 2)}</pre>
//     </div>
//   );
// }

// app/documents/page.tsx
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
// Import Dialog components
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import {
  FileText,
  User,
  Calendar,
  PlusCircle,
  ExternalLink,
  Eye,
  AlertCircle,
  X,
} from "lucide-react"; // Thêm Eye, X
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// --- Interfaces ---
interface UserInfo {
  id: string;
  fullName: string | null;
  email?: string;
  avatarUrl?: string | null;
}
interface DocumentListItem {
  id: string;
  fileName: string;
  documentUrl: string;
  userId: string;
  createdAt: string;
  user: UserInfo;
}
interface CurrentUser {
  id: string;
}
// ---

// --- Hàm Helper ---
const getInitials = (name: string | null | undefined): string => {
  if (!name) return "?";
  const names = name.split(" ");
  if (names.length === 1) return names[0][0]?.toUpperCase() || "?";
  return (
    (names[0][0]?.toUpperCase() || "") +
    (names[names.length - 1][0]?.toUpperCase() || "")
  );
};
const formatDateTime = (
  dateTimeString: string | Date | undefined,
  options: Intl.DateTimeFormatOptions
): string => {
  if (!dateTimeString) return "-";
  try {
    const dateObj =
      typeof dateTimeString === "string"
        ? new Date(dateTimeString)
        : dateTimeString;
    if (isNaN(dateObj.getTime())) throw new Error("Invalid date object");
    return new Intl.DateTimeFormat("vi-VN", options).format(dateObj);
  } catch (e) {
    console.error("Error formatting date:", e);
    return "Lỗi ngày";
  }
};
// ---

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<DocumentListItem[]>([]);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [loadingDocs, setLoadingDocs] = useState(true); // Bắt đầu true vì fetch ngay sau user
  const [error, setError] = useState<string | null>(null);

  // State cho Preview Dialog
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewDocument, setPreviewDocument] =
    useState<DocumentListItem | null>(null);

  const router = useRouter();

  // 1. Fetch user hiện tại
  useEffect(() => {
    async function fetchCurrentUser() {
      setLoadingUser(true);
      setError(null);
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          const userData = data.user || data;
          if (userData && userData.id) {
            setCurrentUser({ id: userData.id });
          } else {
            throw new Error("Không thể lấy ID người dùng.");
          }
        } else if (res.status === 401) {
          setError("Yêu cầu đăng nhập.");
          router.push("/login?redirect=/documents");
        } else {
          throw new Error(`Lỗi ${res.status} khi lấy thông tin người dùng.`);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Lỗi không xác định.");
        setCurrentUser(null);
      } finally {
        setLoadingUser(false);
      }
    }
    fetchCurrentUser();
  }, [router]);

  // 2. Fetch documents của user hiện tại (chạy khi có currentUser)
  useEffect(() => {
    if (currentUser?.id) {
      async function fetchDocuments() {
        setLoadingDocs(true); // Bắt đầu loading docs
        //setError(null); // Không reset lỗi ở đây để giữ lỗi fetch user nếu có
        try {
          const response = await fetch(
            `/api/documents?userId=${currentUser.id}`
          );
          if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
          }
          const data = await response.json();
          if (data.success && Array.isArray(data.data)) {
            setDocuments(data.data);
          } else {
            throw new Error(data.message || "Lỗi tải danh sách tài liệu.");
          }
        } catch (err: any) {
          console.error("Error fetching documents:", err);
          setError(err.message || "Đã xảy ra lỗi khi tải tài liệu.");
          setDocuments([]);
        } finally {
          setLoadingDocs(false);
        } // Kết thúc loading docs
      }
      fetchDocuments();
    } else if (!loadingUser && !currentUser) {
      // Nếu load user xong mà không có user -> không fetch docs
      setLoadingDocs(false);
      setDocuments([]);
    }
  }, [currentUser, loadingUser]); // Chạy lại khi currentUser thay đổi hoặc loadingUser xong

  // Hàm xử lý khi bấm nút Preview
  const handlePreviewClick = (doc: DocumentListItem) => {
    setPreviewDocument(doc);
    setIsPreviewOpen(true);
  };

  const isLoading = loadingUser || loadingDocs;

  return (
    <TooltipProvider delayDuration={100}>
      <div className="container mx-auto p-4 lg:p-6 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <h1 className="text-2xl lg:text-3xl font-semibold">
            Quản lý Tài liệu
          </h1>
          <Button asChild>
            <Link href="/documents/upload">
              <PlusCircle className="mr-2 h-4 w-4" /> Tải lên tài liệu
            </Link>
          </Button>
        </div>

        {/* BỎ Phần Tìm kiếm và Lọc */}

        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>Danh sách tài liệu của bạn</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading && (
              <div className="space-y-3">
                {" "}
                <Skeleton className="h-12 w-full rounded-md" />{" "}
                <Skeleton className="h-12 w-full rounded-md" />{" "}
                <Skeleton className="h-12 w-full rounded-md" />{" "}
              </div>
            )}
            {!isLoading && error && (
              <div className="flex flex-col items-center justify-center min-h-[150px] text-center text-red-600">
                {" "}
                <AlertCircle className="h-10 w-10 mb-2" />{" "}
                <p className="font-medium">Không thể tải tài liệu</p>{" "}
                <p className="text-sm">{error}</p>{" "}
              </div>
            )}
            {!isLoading && !error && documents.length === 0 && (
              <div className="flex flex-col items-center justify-center min-h-[150px] text-center text-muted-foreground">
                {" "}
                <FileText className="h-10 w-10 mb-2" />{" "}
                <p className="font-medium">Chưa có tài liệu nào</p>{" "}
                <p className="text-sm">
                  Nhấn nút "Tải lên tài liệu" để bắt đầu.
                </p>{" "}
              </div>
            )}
            {!isLoading && !error && documents.length > 0 && (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tên File</TableHead>
                      <TableHead className="hidden lg:table-cell">
                        Người tải lên
                      </TableHead>
                      <TableHead className="hidden sm:table-cell text-right">
                        Ngày tải lên
                      </TableHead>
                      {/* Giữ nguyên chiều rộng cột Hành động */}
                      <TableHead className="text-right w-[120px]">
                        Hành động
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {documents.map((doc) => (
                      <TableRow key={doc.id} className="hover:bg-muted/50">
                        <TableCell className="font-medium max-w-[200px] sm:max-w-xs md:max-w-md">
                          {/* Link vào tên file vẫn giữ nguyên */}
                          <Link
                            href={`/documents/${doc.id}`}
                            title={doc.fileName}
                            className="flex items-center gap-2 hover:underline"
                          >
                            <FileText className="h-4 w-4 flex-shrink-0 text-primary" />
                            <span className="truncate">{doc.fileName}</span>
                          </Link>
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">
                          <div className="flex items-center gap-2">
                            <Avatar className="h-6 w-6">
                              {" "}
                              <AvatarImage
                                src={doc.user?.avatarUrl ?? undefined}
                                alt={doc.user?.fullName ?? "User"}
                              />{" "}
                              <AvatarFallback>
                                {getInitials(doc.user?.fullName)}
                              </AvatarFallback>{" "}
                            </Avatar>
                            <span className="text-xs truncate">
                              {doc.user?.fullName || "N/A"}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell text-right text-xs text-muted-foreground">
                          {formatDateTime(doc.createdAt, {
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </TableCell>
                        <TableCell className="text-right space-x-1">
                          {/* Nút Preview mới (mở Dialog) */}
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handlePreviewClick(doc)}
                                className="text-muted-foreground hover:text-primary"
                              >
                                <Eye className="h-4 w-4" />
                                <span className="sr-only">Xem trước</span>
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Xem trước file</p>
                            </TooltipContent>
                          </Tooltip>
                          {/* Nút Mở file */}
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button variant="ghost" size="icon" asChild>
                                <a
                                  href={doc.documentUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-muted-foreground hover:text-primary"
                                >
                                  <ExternalLink className="h-4 w-4" />
                                  <span className="sr-only">Mở file</span>
                                </a>
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Mở file trong tab mới</p>
                            </TooltipContent>
                          </Tooltip>
                          {/* BỎ Nút Tải về */}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* --- Preview Dialog --- */}
        <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
          <DialogContent className="max-w-3xl h-[80vh] flex flex-col p-0 gap-0">
            {" "}
            {/* Tăng kích thước và chiều cao */}
            {previewDocument && (
              <>
                <DialogHeader className="p-4 border-b bg-muted/50">
                  <DialogTitle className="flex items-center gap-2 text-lg">
                    <FileText className="h-5 w-5" /> {previewDocument.fileName}
                  </DialogTitle>
                  <DialogDescription>
                    Xem trước tài liệu. Nhấn (X) hoặc ESC để đóng.
                  </DialogDescription>
                </DialogHeader>
                {/* Iframe để hiển thị */}
                <div className="flex-grow p-0 m-0 overflow-hidden">
                  <iframe
                    src={`https://docs.google.com/viewer?url=${encodeURIComponent(
                      previewDocument.documentUrl
                    )}&embedded=true`}
                    className="w-full h-full border-none" // Quan trọng: border-none
                    title={`Preview of ${previewDocument.fileName}`}
                  ></iframe>
                </div>
                {/* Nút đóng (có thể dùng DialogClose hoặc Button thường) */}
                {/* <DialogFooter className="p-4 border-t">
                                 <DialogClose asChild>
                                     <Button type="button" variant="outline">Đóng</Button>
                                 </DialogClose>
                             </DialogFooter> */}
              </>
            )}
          </DialogContent>
        </Dialog>
        {/* --- Kết thúc Preview Dialog --- */}
      </div>
    </TooltipProvider>
  );
}
