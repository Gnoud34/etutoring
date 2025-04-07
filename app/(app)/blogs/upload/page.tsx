"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import {
  Loader2,
  Upload,
  XCircle,
  Image as ImageIcon,
  User as UserIcon,
  Info,
  AlertCircle,
  UploadCloud,
  CheckCircle,
  ShieldAlert,
} from "lucide-react"; // Added ShieldAlert
import Image from "next/image";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type User = {
  id: string;
  username?: string;
  email: string;
  role?: string;
  avatarUrl?: string;
  fullName?: string;
};

const createBlogFormSchema = z.object({
  title: z
    .string()
    .min(3, { message: "Title must be at least 3 characters long." })
    .max(255, { message: "Title cannot exceed 255 characters." }),
  content: z
    .string()
    .min(10, { message: "Content must be at least 10 characters long." }),
});

type CreateBlogFormValues = z.infer<typeof createBlogFormSchema>;
type UploadStatus = "idle" | "uploading" | "success" | "error";

export default function UploadBlogPage() {
  const router = useRouter();
  const [isSubmittingBlog, setIsSubmittingBlog] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>("idle");
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [user, setUser] = useState<User | null>(null);
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  const [userFetchError, setUserFetchError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserData = async () => {
      setIsLoadingUser(true);
      setUserFetchError(null);
      try {
        const response = await fetch("/api/auth/me");
        if (response.ok) {
          const data = await response.json();
          const userData = data.user || data;
          if (userData && userData.id) {
            setUser(userData as User);
          } else {
            setUserFetchError("Could not retrieve valid user information.");
            setUser(null);
          }
        } else if (response.status === 401) {
          setUserFetchError("You need to log in to upload.");
          setUser(null);
        } else {
          setUserFetchError(`Error fetching user: ${response.statusText}`);
          setUser(null);
        }
      } catch (fetchError) {
        console.error("Error fetching user:", fetchError);
        setUserFetchError("Connection error fetching user information.");
        setUser(null);
      } finally {
        setIsLoadingUser(false);
      }
    };
    fetchUserData();
  }, []);

  const form = useForm<CreateBlogFormValues>({
    resolver: zodResolver(createBlogFormSchema),
    defaultValues: { title: "", content: "" },
    mode: "onChange",
  });

  const handleImageUpload = async (file: File) => {
    if (!file) return;
    setUploadStatus("uploading");
    setUploadError(null);
    setUploadedImageUrl(null);
    const toastId = toast.loading("Uploading image...");
    const formData = new FormData();
    formData.append("file", file);
    try {
      const response = await fetch("/api/upload-image", {
        method: "POST",
        body: formData,
      });
      const result = await response.json();
      if (response.ok && result.imageUrl) {
        setUploadedImageUrl(result.imageUrl);
        setUploadStatus("success");
        toast.success("Image uploaded successfully!", { id: toastId });
      } else {
        throw new Error(result.message || "Image upload failed.");
      }
    } catch (error: any) {
      const errorMessage =
        error.message || "Unknown error during image upload.";
      console.error("Image upload error:", error);
      setUploadError(errorMessage);
      setUploadStatus("error");
      toast.error(`Image upload error: ${errorMessage}`, { id: toastId });
      handleRemoveImage();
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleRemoveImage();
      setSelectedFile(file);
      handleImageUpload(file);
    }
  };

  const handleRemoveImage = () => {
    setSelectedFile(null);
    setUploadedImageUrl(null);
    setUploadStatus("idle");
    setUploadError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const onSubmit = async (values: CreateBlogFormValues) => {
    if (uploadStatus === "uploading") {
      toast.error("Please wait for the image upload to complete.");
      return;
    }
    if (!user || !canUpload) {
      // Thêm kiểm tra !canUpload
      toast.error("You do not have permission to create a blog post.");
      return;
    }

    setIsSubmittingBlog(true);
    const toastId = toast.loading("Creating blog post...");
    const dataToSend = {
      title: values.title,
      content: values.content,
      imageUrl: uploadedImageUrl,
    };
    try {
      const response = await fetch("/api/blogs/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dataToSend),
      });
      const result = await response.json();
      if (response.ok && result.success) {
        toast.success("Blog post created successfully!", { id: toastId });
        form.reset();
        handleRemoveImage();
        if (result.data?.id) {
          router.push(`/blogs/${result.data.id}`);
        } else {
          router.push("/blogs");
        }
      } else {
        const errorMessage = result.message || "Failed to create blog post.";
        // Handle specific 403 Forbidden from backend
        if (response.status === 403) {
          toast.error(
            "Permission denied: Only TUTORs or ADMINs can create posts.",
            { id: toastId }
          );
        } else {
          toast.error(errorMessage, { id: toastId });
        }
      }
    } catch (error) {
      console.error("Error creating blog post:", error);
      toast.error("A network or unknown error occurred.", { id: toastId });
    } finally {
      setIsSubmittingBlog(false);
    }
  };

  // --- Biến kiểm tra quyền Upload ---
  const canUpload =
    !isLoadingUser && user && (user.role === "TUTOR" || user.role === "ADMIN");

  // --- Biến disable tổng hợp ---
  // Form bị disable nếu: đang submit blog, đang upload ảnh, đang load user, user chưa load xong, user không có quyền
  const isDisabled =
    isSubmittingBlog ||
    uploadStatus === "uploading" ||
    isLoadingUser ||
    !user ||
    !canUpload;

  // Cần hiển thị thông báo không có quyền không? (Chỉ khi user đã load xong, đã login, nhưng không có quyền)
  const showPermissionAlert = !isLoadingUser && user && !canUpload;

  const acceptedImageTypes =
    "image/png, image/jpeg, image/gif, image/webp, image/svg+xml";

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-semibold flex items-center gap-2">
            <UploadCloud className="h-6 w-6" /> Create New Blog Post
          </CardTitle>
          <CardDescription>
            Fill in the details and upload an optional cover image for your blog
            post.
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-6">
              {/* User Info Section */}
              <div className="p-3 border rounded-md bg-secondary/50">
                {isLoadingUser ? (
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-5 w-5 rounded-full" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                ) : user ? (
                  <TooltipProvider delayDuration={100}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground cursor-default">
                          <UserIcon className="h-4 w-4" />
                          <span>
                            Uploading as:{" "}
                            <span className="font-medium text-foreground">
                              {user.fullName || user.username || user.email}
                            </span>{" "}
                            ({user.role || "No Role"})
                          </span>
                          <Info className="h-3 w-3 text-muted-foreground/70" />
                        </div>
                      </TooltipTrigger>
                      <TooltipContent side="bottom" align="start">
                        <p>UserId: {user.id}</p>
                        <p>Email: {user.email}</p>
                        <p>Role: {user.role || "N/A"}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                ) : (
                  <div className="flex items-center gap-2 text-sm text-destructive">
                    <AlertCircle className="h-4 w-4" />
                    <span>
                      {userFetchError ||
                        "Could not load user information or not logged in."}
                    </span>
                  </div>
                )}
              </div>

              {/* Permission Alert */}
              {showPermissionAlert && (
                <Alert
                  variant="default"
                  className="bg-yellow-50 border-yellow-300 text-yellow-800"
                >
                  <ShieldAlert className="h-4 w-4 !text-yellow-700" />
                  <AlertTitle className="font-semibold">
                    Permission Required
                  </AlertTitle>
                  <AlertDescription>
                    Only users with the TUTOR or ADMIN role can create blog
                    posts. Your current role is '{user?.role || "N/A"}'.
                  </AlertDescription>
                </Alert>
              )}

              {/* Title Field */}
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Title <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter the blog post title..."
                        {...field}
                        disabled={isDisabled}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Image Upload Input */}
              <div className="grid w-full items-center gap-1.5">
                <Label className={cn(isDisabled && "text-muted-foreground/70")}>
                  Cover Image (Optional)
                </Label>
                <Label
                  htmlFor="image-upload-blog"
                  className={cn(
                    "flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm text-muted-foreground ring-offset-background",
                    !isDisabled &&
                      "cursor-pointer hover:bg-accent hover:text-accent-foreground", // Chỉ hover khi không disable
                    isDisabled && "cursor-not-allowed opacity-50",
                    selectedFile &&
                      !uploadedImageUrl &&
                      uploadStatus !== "uploading" &&
                      uploadStatus !== "error" &&
                      !isDisabled &&
                      "text-foreground"
                  )}
                >
                  <span className="truncate">
                    {selectedFile ? selectedFile.name : "Choose image file..."}
                  </span>
                  <UploadCloud className="h-4 w-4 text-muted-foreground" />
                </Label>
                <Input
                  id="image-upload-blog"
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  disabled={isDisabled}
                  accept={acceptedImageTypes}
                  className="hidden"
                />
                {selectedFile && uploadStatus === "idle" && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Size: ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                  </p>
                )}
                <FormDescription
                  className={cn(isDisabled && "text-muted-foreground/70")}
                >
                  Select an image file (max 10MB). The image will be uploaded to
                  Supabase.
                </FormDescription>
              </div>

              {/* Content Field */}
              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Content <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Write your blog post content here..."
                        rows={10}
                        {...field}
                        disabled={isDisabled}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Image Upload Status / Preview Section */}
              <div className="space-y-3 pt-4">
                {uploadStatus === "uploading" && (
                  <div className="flex items-center space-x-2 text-muted-foreground text-sm">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Uploading image...</span>
                  </div>
                )}
                {uploadStatus === "error" && uploadError && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Image Upload Error</AlertTitle>
                    <AlertDescription>{uploadError}</AlertDescription>
                  </Alert>
                )}
                {uploadedImageUrl && uploadStatus === "success" && (
                  <div>
                    <Label className="text-sm font-medium mb-2 block">
                      Image Preview
                    </Label>
                    <div className="relative group w-full max-w-xs border rounded-md overflow-hidden">
                      <Image
                        src={uploadedImageUrl}
                        alt="Image Preview"
                        width={400}
                        height={250}
                        className="object-cover w-full h-auto"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute top-1 right-1 h-6 w-6 opacity-70 group-hover:opacity-100 transition-opacity"
                        onClick={handleRemoveImage}
                        disabled={isSubmittingBlog || isLoadingUser}
                        aria-label="Remove Image"
                      >
                        <XCircle className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>

            {/* Footer with Submit Button */}
            <CardFooter>
              <Button
                type="submit"
                disabled={isDisabled} // Disable dựa trên quyền và các trạng thái khác
                className="w-full"
                aria-disabled={isDisabled} // Thêm aria-disabled để rõ ràng hơn
              >
                {isSubmittingBlog && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {isSubmittingBlog ? (
                  "Publishing Post..."
                ) : (
                  <>
                    <UploadCloud className="mr-2 h-4 w-4" />
                    Publish Post
                  </>
                )}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
    </div>
  );
}
