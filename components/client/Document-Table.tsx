"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  FileText,
  ExternalLink,
  Eye,
  AlertCircle,
  Search,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface UserInfo {
  id: string;
  fullName: string | null;
  email?: string;
  avatarUrl?: string | null;
}
interface DocumentDataFromApi {
  id: string;
  fileName: string;
  documentUrl: string;
  userId: string;
  createdAt: string;
  author: UserInfo;
}
interface DocumentListItem extends Omit<DocumentDataFromApi, "author"> {
  user: UserInfo;
}

const getInitials = (name: string | null | undefined): string => {
  if (!name) return "?";
  const names = name.split(" ");
  if (names.length === 1) return names[0][0]?.toUpperCase() || "?";
  return (
    (names[0][0]?.toUpperCase() || "") +
    (names[names.length - 1][0]?.toUpperCase() || "")
  );
};
const formatDateTime = (dateTimeString: string | Date | undefined): string => {
  if (!dateTimeString) return "-";
  try {
    const dateObj =
      typeof dateTimeString === "string"
        ? new Date(dateTimeString)
        : dateTimeString;
    if (Number.isNaN(dateObj.getTime())) return "Invalid Date";
    const options: Intl.DateTimeFormatOptions = {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    };
    return new Intl.DateTimeFormat("vi-VN", options).format(dateObj);
  } catch {
    return "Date Error";
  }
};

export default function DocumentTable() {
  const [documents, setDocuments] = useState<DocumentListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null); 
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewDocument, setPreviewDocument] =
    useState<DocumentListItem | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setError(null); 
    setDocuments([]);

    async function fetchAllDocuments() {
      try {
        const response = await fetch(`/api/documents`);
        if (!isMounted) return;
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(
            errorData.message || `Lỗi ${response.status} khi tải tài liệu.`
          );
        }
        const data = await response.json();
        if (data.success === true && Array.isArray(data.data)) {
          const fetchedDocs = data.data.map((doc: DocumentDataFromApi) => ({
            ...doc,
            user: doc.author || { id: doc.userId, fullName: "Unknown" },
          }));
          if (isMounted) setDocuments(fetchedDocs);
        } else {
          throw new Error(data.message || "API error.");
        }
      } catch (err) {
        if (isMounted) {
          console.error("Error fetching documents:", err);
          setError(
            err instanceof Error
              ? err.message
              : "Error fetching documents."
          ); 
          setDocuments([]);
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    fetchAllDocuments();

    return () => {
      isMounted = false;
    };
  }, []);

  const handlePreviewClick = (doc: DocumentListItem) => {
    setPreviewDocument(doc);
    setIsPreviewOpen(true);
  };

  const filteredDocuments = useMemo(() => {
    if (!searchTerm.trim()) return documents;
    const lowerSearchTerm = searchTerm.toLowerCase();
    return documents.filter((doc) =>
      doc.fileName?.toLowerCase().includes(lowerSearchTerm)
    );
  }, [documents, searchTerm]);

  return (
    <TooltipProvider delayDuration={100}>
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by file name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 max-w-sm bg-background"
            disabled={isLoading}
          />
        </div>
        <div className="rounded-md border bg-background shadow-sm overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>File name</TableHead>
                <TableHead className="hidden lg:table-cell">
                  Author
                </TableHead>
                <TableHead className="hidden sm:table-cell text-center">
                  Upload date
                </TableHead>
                <TableHead className="text-center w-[80px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, index) => (
                  <TableRow key={`skeleton-${index}`}>
                    <TableCell>
                      <Skeleton className="h-5 w-3/4" />
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <Skeleton className="h-5 w-24" />
                    </TableCell>
                    <TableCell className="hidden sm:table-cell text-right">
                      <Skeleton className="h-5 w-20" />
                    </TableCell>
                    <TableCell className="text-right">
                      <Skeleton className="h-8 w-[68px] rounded-sm" />
                    </TableCell>
                  </TableRow>
                ))
              ) : error ? ( // <<< Sử dụng biến error đã được khai báo lại
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="h-24 text-center text-destructive"
                  >
                    <div className="flex flex-col items-center justify-center">
                      <AlertCircle className="h-8 w-8 mb-1" />
                      <span>{error}</span> 
                    </div>
                  </TableCell>
                </TableRow>
              ) : filteredDocuments.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="h-24 text-center text-muted-foreground"
                  >
                    {searchTerm
                      ? "Cannot found any document."
                      : "There is no document yet."}
                  </TableCell>
                </TableRow>
              ) : (
                filteredDocuments.map((doc) => (
                  <TableRow key={doc.id}>
                    <TableCell className="font-medium max-w-[150px] sm:max-w-xs lg:max-w-sm">
                      <div
                        onClick={() => handlePreviewClick(doc)}
                        title={doc.fileName}
                        className="flex items-center gap-2 hover:underline cursor-pointer group"
                      >
                        <FileText className="h-4 w-4 flex-shrink-0 text-primary group-hover:text-primary/80" />
                        <span className="truncate">{doc.fileName}</span>
                      </div>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <div
                        className="flex items-center gap-2 max-w-[150px]"
                        title={doc.user?.email ?? ""}
                      >
                        <Avatar className="h-6 w-6">
                          <AvatarImage
                            src={doc.user?.avatarUrl ?? undefined}
                            alt={doc.user?.fullName ?? "User"}
                          />
                          <AvatarFallback>
                            {getInitials(doc.user?.fullName)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-xs truncate">
                          {doc.user?.fullName || "N/A"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell text-center text-xs text-muted-foreground">
                      {formatDateTime(doc.createdAt)}
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-end gap-1">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-primary"
                              onClick={() => handlePreviewClick(doc)}
                              aria-label="Preview"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Preview</p>
                          </TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-primary"
                              asChild
                            >
                              <a
                                href={doc.documentUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Mở/Tải file"
                              >
                                <ExternalLink className="h-4 w-4" />
                              </a>
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Open/Download file</p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
          <DialogContent className="max-w-3xl h-[80vh] flex flex-col p-0 gap-0">
            {previewDocument && (
              <>
                <DialogHeader className="p-4 border-b bg-muted/50">
                  <DialogTitle className="flex items-center gap-2 text-lg">
                    <FileText className="h-5 w-5" /> {previewDocument.fileName}
                  </DialogTitle>
                </DialogHeader>
                <div className="flex-grow p-0 m-0 overflow-hidden">
                  <iframe
                    src={`https://docs.google.com/viewer?url=${encodeURIComponent(
                      previewDocument.documentUrl
                    )}&embedded=true`}
                    className="w-full h-full border-none"
                    title={`Preview of ${previewDocument.fileName}`}
                  ></iframe>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}
