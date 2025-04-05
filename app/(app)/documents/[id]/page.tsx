// "use client";

// import { useState, useEffect } from "react";
// import { useParams } from "next/navigation";

// interface DocumentDetail {
//   id: string;
//   text: string;
//   userId: string;
//   fileName: string;
//   documentUrl: string;
//   createdAt: string;
// }

// export default function DocumentDetailPage() {
//   const { id } = useParams();
//   const [document, setDocument] = useState<DocumentDetail | null>(null);
//   const [loading, setLoading] = useState<boolean>(true);
//   const [error, setError] = useState<string | null>(null);

//   useEffect(() => {
//     async function fetchDocument() {
//       if (!id) return;

//       try {
//         const response = await fetch(`/api/documents?id=${id}`);
//         if (!response.ok) {
//           throw new Error(`HTTP error: ${response.status}`);
//         }
//         const data = await response.json();
//         if (data.success && data.data) {
//           setDocument(data.data);
//           setLoading(false);
//         } else {
//           setError(data.message || "Failed to load document.");
//           setLoading(false);
//         }
//       } catch (err: any) {
//         setError(err.message || "An unexpected error occurred.");
//         setLoading(false);
//       }
//     }

//     fetchDocument();
//   }, [id]);

//   if (loading) {
//     return <div>Loading document details...</div>;
//   }

//   if (error) {
//     return <div>Error: {error}</div>;
//   }

//   if (!document) {
//     return <div>Document not found.</div>;
//   }

//   return (
//     <div>
//       <h1>Document Details</h1>
//       <h2>{document.fileName}</h2>
//       <p>ID: {document.id}</p>
//       <p>Text: {document.text}</p>
//       <p>User ID: {document.userId}</p>
//       <p>
//         Document URL:{" "}
//         <a
//           href={document.documentUrl}
//           target="_blank"
//           rel="noopener noreferrer"
//         >
//           {document.documentUrl}
//         </a>
//       </p>
//       <p>Created At: {new Date(document.createdAt).toLocaleString()}</p>
//     </div>
//   );
// }

// app/documents/[id]/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  ArrowLeft,
  FileText,
  User,
  Calendar,
  Link as LinkIcon,
  Download,
  AlertCircle,
} from "lucide-react";

// --- Interfaces ---
interface UserInfo {
  id: string;
  fullName: string | null;
  email: string;
  avatarUrl?: string | null;
}
interface DocumentDetail {
  id: string;
  fileName: string;
  documentUrl: string;
  userId: string;
  createdAt: string;
  user: UserInfo;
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
// const renderDetail = ... // Không cần dùng ở đây nữa nếu không hiển thị dạng key-value đơn giản
// ---

export default function DocumentDetailPage() {
  const { id } = useParams();
  const documentId = Array.isArray(id) ? id[0] : id;
  const router = useRouter();
  const [document, setDocument] = useState<DocumentDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // ... (code fetch document như cũ) ...
    async function fetchDocument() {
      if (!documentId) {
        setError("ID tài liệu không hợp lệ.");
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`/api/documents?id=${documentId}`);
        if (!response.ok) {
          let errorMsg = `HTTP error: ${response.status}`;
          try {
            const errorData = await response.json();
            errorMsg = errorData.message || errorMsg;
          } catch {
            /* ignore */
          }
          throw new Error(errorMsg);
        }
        const data = await response.json();
        if (
          data.success &&
          data.data &&
          data.data.id &&
          data.data.fileName &&
          data.data.user
        ) {
          setDocument(data.data as DocumentDetail);
        } else {
          throw new Error(
            data.message || "Không tìm thấy tài liệu hoặc dữ liệu không hợp lệ."
          );
        }
      } catch (err: any) {
        console.error("Fetch document detail error:", err);
        setError(err.message || "Đã xảy ra lỗi không mong muốn.");
      } finally {
        setLoading(false);
      }
    }
    fetchDocument();
  }, [documentId]);

  // --- Render Loading ---
  if (loading) {
    // ... (JSX Skeleton như cũ) ...
    return (
      <div className="container mx-auto p-4 lg:p-6 space-y-4 animate-pulse">
        {" "}
        <Skeleton className="h-9 w-36 bg-muted" />{" "}
        <Card className="overflow-hidden">
          {" "}
          <CardHeader>
            {" "}
            <Skeleton className="h-5 w-1/4 mb-2 bg-muted" />{" "}
            <Skeleton className="h-8 w-3/4 bg-muted" />{" "}
          </CardHeader>{" "}
          <CardContent className="grid md:grid-cols-2 gap-6 pt-4">
            {" "}
            <div className="space-y-4">
              {" "}
              <div className="space-y-1">
                <Skeleton className="h-4 w-20 bg-muted" />
                <Skeleton className="h-9 w-full bg-muted" />
              </div>{" "}
              <div className="space-y-1">
                <Skeleton className="h-4 w-24 bg-muted" />
                <Skeleton className="h-9 w-3/4 bg-muted" />
              </div>{" "}
            </div>{" "}
            <div className="space-y-4">
              {" "}
              <div className="space-y-1">
                <Skeleton className="h-4 w-28 bg-muted" />
                <div className="flex items-center gap-2">
                  <Skeleton className="h-10 w-10 rounded-full bg-muted" />
                  <Skeleton className="h-5 w-1/2 bg-muted" />
                </div>
              </div>{" "}
              <div className="space-y-1">
                <Skeleton className="h-4 w-24 bg-muted" />
                <Skeleton className="h-5 w-1/2 bg-muted" />
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>
    );
  }
  // --- Render Error or Not Found ---
  if (error || !document) {
    // ... (JSX Error/Not Found như cũ) ...
    return (
      <div className="container mx-auto p-4 pt-10 text-center">
        {" "}
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.back()}
          className="absolute top-6 left-6 flex items-center gap-1.5"
        >
          {" "}
          <ArrowLeft size={16} /> Quay lại{" "}
        </Button>{" "}
        <div className="flex flex-col items-center justify-center min-h-[200px]">
          {" "}
          <AlertCircle className="h-12 w-12 mb-3 text-destructive" />{" "}
          <p className="text-xl font-medium text-destructive">Lỗi</p>{" "}
          <p className="text-muted-foreground">
            {error || "Không tìm thấy tài liệu."}
          </p>{" "}
        </div>{" "}
      </div>
    );
  }

  // --- Render Chính ---
  return (
    <div className="container mx-auto p-4 lg:p-6 space-y-4">
      <Button
        variant="outline"
        size="sm"
        onClick={() => router.back()}
        className="flex items-center gap-1.5 mb-2"
      >
        <ArrowLeft size={16} /> Quay lại danh sách
      </Button>

      <Card className="overflow-hidden shadow-md">
        <CardHeader className="bg-muted/50 p-4 lg:p-6">
          <div className="flex items-center gap-2 text-primary mb-1">
            <FileText className="h-5 w-5" />
            <span className="text-sm font-semibold">Chi tiết tài liệu</span>
          </div>
          <CardTitle className="text-2xl break-words">
            {document.fileName}
          </CardTitle>
        </CardHeader>
        <CardContent className="grid md:grid-cols-2 gap-x-8 gap-y-6 p-4 lg:p-6 text-sm">
          {/* Cột trái: Link và Preview */}
          <div className="space-y-4">
            <div>
              <dt className="font-semibold text-muted-foreground flex items-center gap-1.5 mb-1">
                <LinkIcon className="h-4 w-4" /> Đường dẫn & Tải về
              </dt>
              <dd className="flex flex-wrap items-center gap-2">
                <a
                  href={document.documentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline break-all text-xs sm:text-sm"
                  title={document.documentUrl}
                >
                  {" "}
                  {document.documentUrl}{" "}
                </a>
                <Button
                  variant="default"
                  size="sm"
                  asChild
                  className="flex-shrink-0"
                >
                  <a href={document.documentUrl} download={document.fileName}>
                    {" "}
                    <Download className="h-3.5 w-3.5 mr-1" /> Tải về{" "}
                  </a>
                </Button>
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-muted-foreground flex items-center gap-1.5 mb-2">
                {" "}
                Xem trước{" "}
              </dt>
              <div className="border rounded-md overflow-hidden aspect-video bg-gray-100 dark:bg-gray-800">
                <iframe
                  src={`https://docs.google.com/viewer?url=${encodeURIComponent(
                    document.documentUrl
                  )}&embedded=true`}
                  className="w-full h-full"
                  style={{ border: "none" }}
                  title={`Preview of ${document.fileName}`}
                ></iframe>
              </div>
            </div>
          </div>

          {/* Cột phải: Thông tin Meta */}
          <div className="space-y-4 md:border-l md:pl-8">
            <div>
              <dt className="font-semibold text-muted-foreground flex items-center gap-1.5 mb-1">
                {" "}
                <User className="h-4 w-4" /> Người tải lên{" "}
              </dt>
              <dd className="flex items-center gap-2">
                <Avatar className="h-9 w-9">
                  {" "}
                  <AvatarImage
                    src={document.user?.avatarUrl ?? undefined}
                    alt={document.user?.fullName ?? "User"}
                  />{" "}
                  <AvatarFallback>
                    {getInitials(document.user?.fullName)}
                  </AvatarFallback>{" "}
                </Avatar>
                <div className="flex flex-col">
                  {" "}
                  <span className="font-medium">
                    {document.user?.fullName || "N/A"}
                  </span>{" "}
                  <span className="text-xs text-muted-foreground">
                    {document.user?.email}
                  </span>{" "}
                </div>
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-muted-foreground flex items-center gap-1.5 mb-1">
                {" "}
                <Calendar className="h-4 w-4" /> Ngày tải lên{" "}
              </dt>
              <dd>
                {formatDateTime(document.createdAt, {
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </dd>
            </div>
            {/* ĐÃ BỎ PHẦN THÔNG TIN HỆ THỐNG */}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
