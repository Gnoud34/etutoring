// "use client";

// import React, { useEffect, useState } from "react";
// import { useParams, useRouter } from "next/navigation";
// import Link from "next/link";
// import Image from "next/image";
// import { format } from "date-fns";
// import { Card, CardContent, CardHeader } from "@/components/ui/card";
// import { Skeleton } from "@/components/ui/skeleton";
// import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
// import { Separator } from "@/components/ui/separator";
// import { Textarea } from "@/components/ui/textarea";
// import { Button } from "@/components/ui/button";
// import { Label } from "@/components/ui/label";
// import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
// import { Terminal, Share2, Loader2, User as UserIcon } from "lucide-react";
// import { toast } from "sonner";

// interface Author {
//   id: string;
//   fullName: string | null;
//   email: string;
//   avatarUrl?: string | null;
//   role?: string;
// }
// interface Comment {
//   id: string;
//   content: string;
//   createdAt: string;
//   author: Author;
// }
// interface BlogDetail {
//   id: string;
//   title: string;
//   imageUrl: string | null;
//   content: string;
//   createdAt: string;
//   author: Author;
//   Comment: Comment[];
// }

// export default function BlogPostPage() {
//   const params = useParams();
//   const blogId = params.id as string;
//   const router = useRouter();

//   const [blog, setBlog] = useState<BlogDetail | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const [commentContent, setCommentContent] = useState("");
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [submitError, setSubmitError] = useState<string | null>(null);
//   const [currentUser, setCurrentUser] = useState<{ id: string } | null>(null);

//   useEffect(() => {
//     async function checkAuth() {
//       try {
//         const res = await fetch("/api/auth/me");
//         if (res.ok) {
//           const userData = await res.json();
//           if (userData?.id) setCurrentUser({ id: userData.id });
//           else setCurrentUser(null);
//         } else {
//           setCurrentUser(null);
//         }
//       } catch {
//         setCurrentUser(null);
//       }
//     }
//     checkAuth();
//   }, []);

//   const fetchBlogDetail = async (id: string, initialLoad = false) => {
//     if (initialLoad) setLoading(true);
//     try {
//       const res = await fetch(`/api/blogs?id=${id}`);
//       if (!res.ok) {
//         if (res.status === 404) throw new Error("404 - Blog post not found.");
//         const errData = await res.json().catch(() => ({}));
//         throw new Error(errData.message || `Network error: ${res.status}`);
//       }
//       const data = await res.json();
//       if (data.success && data.data) {
//         const sortedBlogData = {
//           ...data.data,
//           Comment: Array.isArray(data.data.Comment)
//             ? [...data.data.Comment].sort(
//                 (a, b) =>
//                   new Date(b.createdAt).getTime() -
//                   new Date(a.createdAt).getTime()
//               )
//             : [],
//         };
//         setBlog(sortedBlogData);
//         if (initialLoad) setError(null);
//       } else {
//         throw new Error(data.message || "Could not load blog post data.");
//       }
//     } catch (err: unknown) {
//       console.error("Error fetching blog detail:", err);
//       if (initialLoad)
//         setError(
//           err.message || "An error occurred while loading the blog post."
//         );
//     } finally {
//       if (initialLoad) setLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (blogId) {
//       fetchBlogDetail(blogId, true);
//     } else {
//       setError("Invalid blog post ID.");
//       setLoading(false);
//     }
//   }, [blogId]);

//   const handleCommentSubmit = async (
//     event: React.FormEvent<HTMLFormElement>
//   ) => {
//     event.preventDefault();
//     if (!commentContent.trim() || isSubmitting || !currentUser) {
//       if (!currentUser) toast.error("Please log in to comment.");
//       return;
//     }
//     setIsSubmitting(true);
//     setSubmitError(null);
//     try {
//       const response = await fetch(`/api/blogs/comment?blogId=${blogId}`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ content: commentContent }),
//       });
//       const result = await response.json();
//       if (response.ok && result.success) {
//         setCommentContent("");
//         toast.success("Comment posted successfully!");
//         await fetchBlogDetail(blogId);
//       } else {
//         throw new Error(
//           result.message || "Failed to post comment. Please try again."
//         );
//       }
//     } catch (err) {
//       console.error("Error submitting comment:", err);
//       const errMsg =
//         err instanceof Error
//           ? err.message
//           : "Network error submitting comment. Please try again.";
//       setSubmitError(errMsg);
//       toast.error(errMsg);
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   const handleShare = async () => {
//     try {
//       if (!window?.location?.href) throw new Error("Cannot get current URL.");
//       await navigator.clipboard.writeText(window.location.href);
//       toast.success("Link copied to clipboard!");
//     } catch (err) {
//       console.error("Failed to copy link: ", err);
//       toast.error("Failed to copy link.");
//     }
//   };

//   const formatDate = (
//     dateString: string | undefined,
//     formatString: string = "PPp"
//   ) => {
//     if (!dateString) return "Date unavailable";
//     try {
//       return format(new Date(dateString), formatString);
//     } catch {
//       return "Invalid date";
//     }
//   };

//   if (loading) {
//     return (
//       <div className="container mx-auto px-4 py-8 max-w-3xl space-y-6">
//         <Skeleton className="h-10 w-3/4" />
//         <div className="flex items-center space-x-3">
//           <Skeleton className="h-10 w-10 rounded-full" />
//           <div className="space-y-2">
//             {" "}
//             <Skeleton className="h-4 w-32" /> <Skeleton className="h-3 w-24" />{" "}
//           </div>
//         </div>
//         <Skeleton className="w-full h-64 rounded-lg" />
//         <Separator />
//         <div className="space-y-3">
//           {" "}
//           <Skeleton className="h-4 w-full" />{" "}
//           <Skeleton className="h-4 w-full" /> <Skeleton className="h-4 w-5/6" />{" "}
//           <Skeleton className="h-4 w-full" />{" "}
//         </div>
//         <Separator />
//         <div>
//           {" "}
//           <Skeleton className="h-6 w-1/4 mb-4" />{" "}
//           <div className="space-y-4">
//             {" "}
//             <Skeleton className="h-20 w-full rounded-md" />{" "}
//             <Skeleton className="h-20 w-full rounded-md" />{" "}
//           </div>{" "}
//         </div>
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="container mx-auto px-4 py-8 text-center">
//         <Alert variant="destructive" className="max-w-md mx-auto">
//           <Terminal className="h-4 w-4" />
//           <AlertTitle>Error Loading Page</AlertTitle>
//           <AlertDescription>{error}</AlertDescription>
//         </Alert>
//         <Link href="/blogs" className="mt-6 inline-block">
//           <Button variant="outline">Back to Blog List</Button>
//         </Link>
//       </div>
//     );
//   }

//   if (!blog) {
//     return (
//       <div className="container mx-auto px-4 py-8 text-center text-muted-foreground">
//         Blog post data not found.
//         <Link href="/blogs" className="mt-4 inline-block">
//           <Button variant="link">Back to Blog List</Button>
//         </Link>
//       </div>
//     );
//   }

//   return (
//     <div className="container mx-auto px-4 py-8 max-w-3xl">
//       <Link
//         href="/blogs"
//         className="text-sm text-primary hover:underline mb-4 inline-block"
//       >
//         &larr; View All Posts
//       </Link>

//       <article>
//         {blog.imageUrl && (
//           <div className="mb-6 aspect-video relative">
//             <Image
//               src={blog.imageUrl}
//               alt={blog.title}
//               fill
//               className="w-full h-full object-cover rounded-lg"
//               priority
//               sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 896px"
//             />
//           </div>
//         )}
//         <h1 className="text-3xl md:text-4xl font-bold mb-4 leading-tight tracking-tight">
//           {blog.title}
//         </h1>
//         <div className="flex flex-wrap items-center justify-between gap-y-2 text-sm text-muted-foreground mb-6">
//           <div className="flex items-center space-x-3">
//             <Avatar className="h-10 w-10 border">
//               <AvatarImage
//                 src={blog.author?.avatarUrl || undefined}
//                 alt={blog.author?.fullName || blog.author?.email}
//               />
//               <AvatarFallback>
//                 {blog.author?.fullName?.trim().charAt(0).toUpperCase() ||
//                   blog.author?.email?.charAt(0).toUpperCase() ||
//                   "?"}
//               </AvatarFallback>
//             </Avatar>
//             <div>
//               <p className="font-medium text-foreground">
//                 {blog.author?.fullName ||
//                   blog.author?.email ||
//                   "Unknown Author"}
//               </p>
//               <p>Posted on {formatDate(blog.createdAt, "PP")}</p>
//             </div>
//           </div>
//           <Button variant="outline" size="sm" onClick={handleShare}>
//             <Share2 className="mr-2 h-4 w-4" /> Share
//           </Button>
//         </div>
//         <Separator className="my-6" />
//         <div
//           className="prose prose-lg dark:prose-invert max-w-none"
//           dangerouslySetInnerHTML={{ __html: blog.content }}
//         />
//       </article>

//       <Separator className="my-8" />

//       <section aria-labelledby="comment-heading">
//         <h2 id="comment-heading" className="text-2xl font-semibold mb-6">
//           Comments ({blog.Comment.length})
//         </h2>
//         {currentUser ? (
//           <form onSubmit={handleCommentSubmit} className="mb-8">
//             <Label
//               htmlFor="commentContent"
//               className="text-base font-medium mb-2 block"
//             >
//               Leave a comment
//             </Label>
//             <Textarea
//               id="commentContent"
//               placeholder="What are your thoughts?"
//               value={commentContent}
//               onChange={(e) => setCommentContent(e.target.value)}
//               rows={4}
//               required
//               disabled={isSubmitting}
//               className="mb-3"
//             />
//             {submitError && (
//               <Alert variant="destructive" className="mb-3 text-xs">
//                 <AlertTitle>Error</AlertTitle>
//                 <AlertDescription>{submitError}</AlertDescription>
//               </Alert>
//             )}
//             <Button
//               type="submit"
//               disabled={isSubmitting || !commentContent.trim()}
//             >
//               {isSubmitting ? (
//                 <Loader2 className="mr-2 h-4 w-4 animate-spin" />
//               ) : null}
//               {isSubmitting ? "Posting..." : "Post Comment"}
//             </Button>
//           </form>
//         ) : (
//           <div className="mb-8 p-4 border rounded-md bg-muted/50 text-center text-sm">
//             <Link
//               href={`/login?redirect=/blogs/${blogId}`}
//               className="text-primary hover:underline font-medium"
//             >
//               Log in
//             </Link>{" "}
//             to post a comment.
//           </div>
//         )}

//         <div className="space-y-5">
//           {blog.Comment.length > 0 ? (
//             blog.Comment.map((comment) => (
//               <Card key={comment.id} className="overflow-hidden">
//                 <CardHeader className="flex flex-row items-start space-x-3 bg-muted/50 p-3 border-b">
//                   <Avatar className="h-8 w-8 border">
//                     <AvatarImage
//                       src={comment.author?.avatarUrl || undefined}
//                       alt={comment.author?.fullName || comment.author?.email}
//                     />
//                     <AvatarFallback>
//                       {comment.author?.fullName
//                         ?.trim()
//                         .charAt(0)
//                         .toUpperCase() ||
//                         comment.author?.email?.charAt(0).toUpperCase() ||
//                         "?"}
//                     </AvatarFallback>
//                   </Avatar>
//                   <div className="flex-1">
//                     <p className="text-sm font-semibold text-foreground">
//                       {comment.author?.fullName ||
//                         comment.author?.email ||
//                         "Anonymous User"}
//                       {comment.author?.role && (
//                         <span className="ml-2 text-xs font-normal text-muted-foreground">
//                           ({comment.author.role})
//                         </span>
//                       )}
//                     </p>
//                     <p className="text-xs text-muted-foreground">
//                       {formatDate(comment.createdAt)}
//                     </p>
//                   </div>
//                 </CardHeader>
//                 <CardContent className="p-3 text-sm">
//                   <p className="whitespace-pre-wrap">{comment.content}</p>
//                 </CardContent>
//               </Card>
//             ))
//           ) : (
//             <p className="text-center text-muted-foreground py-4">
//               No comments yet. Be the first!
//             </p>
//           )}
//         </div>
//       </section>
//     </div>
//   );
// }

"use client";

import type React from "react";
import { useCallback, useEffect, useState } from "react";
import ReactMarkdown from 'react-markdown';
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { format } from "date-fns";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Terminal,
  Share2,
  Loader2,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

// --- Types ---
interface Author {
  id: string;
  fullName: string | null;
  email: string;
  avatarUrl?: string | null;
  role?: string;
}
interface Comment {
  id: string;
  content: string;
  createdAt: string;
  author: Author;
}
interface BlogDetail {
  id: string;
  title: string;
  imageUrl: string | null;
  content: string;
  createdAt: string;
  author: Author;
  Comment: Comment[];
}
interface CurrentUser {
  id: string;
  role?: string;
}

// --- Component ---
export default function BlogPostPage() {
  const params = useParams();
  const blogId = params.id as string;
  const router = useRouter();

  // --- State ---
  const [blog, setBlog] = useState<BlogDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [commentContent, setCommentContent] = useState("");
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // --- Effects ---
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const userData = await res.json();
          const user = userData.user || userData;
          if (user?.id) {
            setCurrentUser({ id: user.id, role: user.role });
          } else {
            setCurrentUser(null);
          }
        } else {
          setCurrentUser(null);
        }
      } catch {
        setCurrentUser(null);
      }
    }
    checkAuth();
  }, []);

  const fetchBlogDetail = useCallback(async (id: string, initialLoad = false) => {
    if (initialLoad) setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/blogs?id=${id}`);
      if (!res.ok) {
        if (res.status === 404) throw new Error("404 - Blog post not found.");
        if (res.status === 401)
          throw new Error("401 - Authentication required to view this post.");
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || `Network error: ${res.status}`);
      }
      const data = await res.json();
      if (data.success && data.data) {
        if (!data.data.author || !data.data.author.id) {
          throw new Error("Blog data is missing author information.");
        }
        const sortedBlogData = {
          ...data.data,
          Comment: Array.isArray(data.data.Comment)
            ? [...data.data.Comment].sort(
                (a, b) =>
                  new Date(b.createdAt).getTime() -
                  new Date(a.createdAt).getTime()
              )
            : [],
        };
        setBlog(sortedBlogData);
      } else {
        throw new Error(data.message || "Could not load blog post data.");
      }
    } catch (err: unknown) {
      console.error("Error fetching blog detail:", err);
      if (initialLoad)
        setError(
          (err instanceof Error ? err.message : "An error occurred while loading the blog post.")
        );
    } finally {
      if (initialLoad) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (blogId) {
      fetchBlogDetail(blogId, true);
    } else {
      setError("Invalid blog post ID.");
      setLoading(false);
    }
  }, [blogId, fetchBlogDetail]);

  // --- Handlers ---
  const handleCommentSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    if (!commentContent.trim() || isSubmittingComment || !currentUser) {
      if (!currentUser) toast.error("Please log in to comment.");
      return;
    }
    setIsSubmittingComment(true);
    setSubmitError(null);
    try {
      const response = await fetch(`/api/blogs/comment?blogId=${blogId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: commentContent }),
      });
      const result = await response.json();
      if (response.ok && result.success) {
        setCommentContent("");
        toast.success("Comment posted successfully!");
        await fetchBlogDetail(blogId);
      } else {
        throw new Error(
          result.message || "Failed to post comment. Please try again."
        );
      }
    } catch (err) {
      console.error("Error submitting comment:", err);
      const errMsg =
        err instanceof Error
          ? err.message
          : "Network error submitting comment. Please try again.";
      setSubmitError(errMsg);
      toast.error(errMsg);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!blog) return;
    setIsDeleting(true);
    const toastId = toast.loading("Deleting post...");

    try {
      const response = await fetch(`/api/blogs/delete?id=${blogId}`, {
        method: "POST",
      });

      const result = await response.json();

      if (response.ok && result.success) {
        toast.success("Blog post deleted successfully.", { id: toastId });
        router.push("/blogs");
      } else {
        throw new Error(result.message || "Failed to delete post.");
      }
    } catch (error: unknown) {
      console.error("Delete error:", error);
      toast.error(`Error deleting post: ${error instanceof Error ? error.message : 'Unknown error'}`, { id: toastId });
      setIsDeleting(false);
    }
  };

  const handleShare = async () => {
    try {
      if (!window?.location?.href) throw new Error("Cannot get current URL.");
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    } catch (err) {
      console.error("Failed to copy link: ", err);
      toast.error("Failed to copy link.");
    }
  };

  const formatDate = (
    dateString: string | undefined,
    formatString = "PPp"
  ) => {
    if (!dateString) return "Date unavailable";
    try {
      return format(new Date(dateString), formatString);
    } catch {
      return "Invalid date";
    }
  };

  // --- Render Logic ---
  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-3xl space-y-6">
        <Skeleton className="h-10 w-3/4" />
        <div className="flex items-center space-x-3">
          <Skeleton className="h-10 w-10 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-32" /> <Skeleton className="h-3 w-24" />
          </div>
        </div>
        <Skeleton className="w-full h-64 rounded-lg" />
        <Separator />
        <div className="space-y-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" /> <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-full" />
        </div>
        <Separator />
        <div>
          <Skeleton className="h-6 w-1/4 mb-4" />
          <div className="space-y-4">
            <Skeleton className="h-20 w-full rounded-md" />
            <Skeleton className="h-20 w-full rounded-md" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <Alert variant="destructive" className="max-w-md mx-auto">
          <Terminal className="h-4 w-4" />
          <AlertTitle>Error Loading Page</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <Link href="/blogs" className="mt-6 inline-block">
          <Button variant="outline">Back to Blog List</Button>
        </Link>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="container mx-auto px-4 py-8 text-center text-muted-foreground">
        Blog post data could not be loaded or does not exist.
        <Link href="/blogs" className="mt-4 inline-block">
          <Button variant="link">Back to Blog List</Button>
        </Link>
      </div>
    );
  }

  const canDelete =
    currentUser &&
    blog &&
    (currentUser.id === blog.author.id || currentUser.role === "ADMIN");

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <Link
        href="/blogs"
        className="text-sm text-primary hover:underline mb-4 inline-block"
      >
        &larr; View All Posts
      </Link>

      <article>
        {blog.imageUrl && (
          <div className="mb-6 aspect-video relative">
            <Image
              src={blog.imageUrl}
              alt={blog.title}
              fill
              className="w-full h-full object-cover rounded-lg"
              priority
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 896px"
            />
          </div>
        )}
        <h1 className="text-3xl md:text-4xl font-bold mb-4 leading-tight tracking-tight">
          {blog.title}
        </h1>
        <div className="flex flex-wrap items-center justify-between gap-y-4 gap-x-4 text-sm text-muted-foreground mb-6">
          <div className="flex items-center space-x-3">
            <Avatar className="h-10 w-10 border">
              <AvatarImage
                src={blog.author?.avatarUrl || undefined}
                alt={blog.author?.fullName || blog.author?.email}
              />
              <AvatarFallback>
                {blog.author?.fullName?.trim().charAt(0).toUpperCase() ||
                  blog.author?.email?.charAt(0).toUpperCase() ||
                  "?"}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium text-foreground">
                {blog.author?.fullName ||
                  blog.author?.email ||
                  "Unknown Author"}
              </p>
              <p>Posted on {formatDate(blog.createdAt, "PP")}</p>
            </div>
          </div>

          <div className="flex items-center gap-x-2">
            <Button variant="outline" size="sm" onClick={handleShare}>
              <Share2 className="mr-2 h-4 w-4" /> Share
            </Button>

            {canDelete && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="sm" disabled={isDeleting}>
                    {isDeleting ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="mr-2 h-4 w-4" />
                    )}
                    Delete
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      Are you absolutely sure?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete
                      this blog post and all its comments.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel disabled={isDeleting}>
                      Cancel
                    </AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleDeleteConfirm}
                      disabled={isDeleting}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      {isDeleting && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Yes, delete post
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        </div>
        <div className="prose prose-lg dark:prose-invert max-w-none">
          <ReactMarkdown>{blog.content}</ReactMarkdown>
        </div>
      </article>

      <Separator className="my-8" />

      <section aria-labelledby="comment-heading">
        <h2 id="comment-heading" className="text-2xl font-semibold mb-6">
          Comments ({blog.Comment.length})
        </h2>
        {currentUser ? (
          <form onSubmit={handleCommentSubmit} className="mb-8">
            <Label
              htmlFor="commentContent"
              className="text-base font-medium mb-2 block"
            >
              Leave a comment
            </Label>
            <Textarea
              id="commentContent"
              placeholder="What are your thoughts?"
              value={commentContent}
              onChange={(e) => setCommentContent(e.target.value)}
              rows={4}
              required
              disabled={isSubmittingComment}
              className="mb-3"
            />
            {submitError && (
              <Alert variant="destructive" className="mb-3 text-xs">
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{submitError}</AlertDescription>
              </Alert>
            )}
            <Button
              type="submit"
              disabled={isSubmittingComment || !commentContent.trim()}
            >
              {isSubmittingComment ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              {isSubmittingComment ? "Posting..." : "Post Comment"}
            </Button>
          </form>
        ) : (
          <div className="mb-8 p-4 border rounded-md bg-muted/50 text-center text-sm">
            <Link
              href={`/login?redirect=/blogs/${blogId}`}
              className="text-primary hover:underline font-medium"
            >
              Log in
            </Link>{" "}
            to post a comment.
          </div>
        )}
        <div className="space-y-5">
          {blog.Comment.length > 0 ? (
            blog.Comment.map((comment) => (
              <Card key={comment.id} className="overflow-hidden">
                <CardHeader className="flex flex-row items-start space-x-3 bg-muted/50 p-3 border-b">
                  <Avatar className="h-8 w-8 border">
                    <AvatarImage
                      src={comment.author?.avatarUrl || undefined}
                      alt={comment.author?.fullName || comment.author?.email}
                    />
                    <AvatarFallback>
                      {comment.author?.fullName
                        ?.trim()
                        .charAt(0)
                        .toUpperCase() ||
                        comment.author?.email?.charAt(0).toUpperCase() ||
                        "?"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-foreground">
                      {comment.author?.fullName ||
                        comment.author?.email ||
                        "Anonymous User"}
                      {comment.author?.role && (
                        <span className="ml-2 text-xs font-normal text-muted-foreground">
                          ({comment.author.role})
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(comment.createdAt)}
                    </p>
                  </div>
                </CardHeader>
                <CardContent className="p-3 text-sm">
                  <p className="whitespace-pre-wrap">{comment.content}</p>
                </CardContent>
              </Card>
            ))
          ) : (
            <p className="text-center text-muted-foreground py-4">
              No comments yet. Be the first!
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
