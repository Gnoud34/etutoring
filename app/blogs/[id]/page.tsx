// app/blogs/[id]/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"; // Thêm Alert để báo lỗi submit
import { Terminal } from "lucide-react"; // Icon cho Alert (tùy chọn)


// Định nghĩa Type chi tiết (Giữ nguyên)
interface Author {
  id: string;
  fullName: string | null;
  email: string;
  avatarUrl?: string | null; // Thêm nếu có avatar
}
interface Comment {
  id: string;
  content: string;
  createdAt: string;
  author: Author; // API cần trả về thông tin author của comment
}
interface BlogDetail {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  author: Author;
  Comment: Comment[];
}

export default function BlogPostPage() {
  const params = useParams();
  const blogId = params.id as string;

  const [blog, setBlog] = useState<BlogDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [commentContent, setCommentContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Hàm fetch chi tiết (tách ra để tái sử dụng khi submit comment)
   const fetchBlogDetail = async (id: string, initialLoad = false) => {
        if(initialLoad) setLoading(true); // Chỉ set loading true khi tải lần đầu
        // Không reset lỗi submit ở đây
        try {
            const res = await fetch(`/api/blogs?id=${id}`);
            if (!res.ok) {
                 if (res.status === 404) throw new Error('404 - Bài viết không tồn tại.');
                 throw new Error(`Lỗi mạng: ${res.status}`);
            }
            const data = await res.json();
            if (data.success && data.data) {
                setBlog(data.data);
                if(initialLoad) setError(null); // Reset lỗi fetch chính khi thành công lần đầu
            } else {
                throw new Error(data.message || 'Không thể tải dữ liệu bài viết.');
            }
        } catch (err: any) {
            console.error('Error fetching blog detail:', err);
            if(initialLoad) setError(err.message || 'Đã xảy ra lỗi khi tải bài viết.'); // Chỉ set lỗi fetch chính khi tải lần đầu
        } finally {
            if(initialLoad) setLoading(false); // Chỉ set loading false khi tải lần đầu
        }
    };

  useEffect(() => {
    if (blogId) {
      fetchBlogDetail(blogId, true); // Gọi fetch lần đầu
    } else {
      setError("ID bài viết không hợp lệ.");
      setLoading(false);
    }
  }, [blogId]);

  const handleCommentSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!commentContent.trim() || isSubmitting) return;

    setIsSubmitting(true);
    setSubmitError(null); // Reset lỗi submit trước khi gửi

    try {
      const response = await fetch('/api/comments', { // API tạo comment
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: commentContent, blogId: blogId }),
      });
      const result = await response.json();

      if (response.ok && result.success) {
        setCommentContent(''); // Xóa input
        // Cập nhật danh sách bình luận bằng cách fetch lại hoặc thêm vào state
        await fetchBlogDetail(blogId); // Fetch lại để lấy comment mới nhất
        // Hoặc: Cập nhật state trực tiếp (nếu API trả về comment mới kèm author)
        // if (blog && result.data) {
        //    setBlog({ ...blog, Comment: [result.data, ...blog.Comment] });
        // }
      } else {
        setSubmitError(result.message || 'Gửi bình luận thất bại. Vui lòng thử lại.');
      }
    } catch (err) {
      console.error("Error submitting comment:", err);
      setSubmitError('Lỗi kết nối mạng khi gửi bình luận. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Hàm định dạng ngày tháng chi tiết
  const formatDateLong = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  }

  // === Render Loading State ===
  if (loading) {
     return (
          <div className="container mx-auto px-4 py-8 max-w-3xl space-y-6">
             <Skeleton className="h-8 w-3/4" /> {/* Title */}
             <div className="flex items-center space-x-3">
                 <Skeleton className="h-10 w-10 rounded-full" />
                 <div className="space-y-2"> <Skeleton className="h-4 w-32" /> <Skeleton className="h-3 w-24" /> </div>
             </div>
             <Separator />
             <div className="space-y-3"> {/* Content */}
                <Skeleton className="h-4 w-full" /> <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" /> <Skeleton className="h-4 w-full" />
             </div>
             <Separator />
              <div> {/* Comments Section Skeleton */}
                 <Skeleton className="h-6 w-1/4 mb-4" />
                 <div className="space-y-4">
                    <Skeleton className="h-20 w-full" />
                    <Skeleton className="h-20 w-full" />
                 </div>
             </div>
          </div>
        );
  }

  // === Render Error State ===
  if (error) {
     return (
          <div className="container mx-auto px-4 py-8 text-center">
              <Alert variant="destructive" className="max-w-md mx-auto">
                  <Terminal className="h-4 w-4" />
                  <AlertTitle>Lỗi Tải Trang</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
              </Alert>
              <Link href="/blogs" className="mt-6 inline-block">
                  <Button variant="outline">Quay lại danh sách</Button>
              </Link>
          </div>
        );
  }

  // === Render Blog Detail ===
  if (!blog) { // Trường hợp không loading, không error nhưng không có data
     return (
        <div className="container mx-auto px-4 py-8 text-center text-muted-foreground">
            Không tìm thấy dữ liệu bài viết.
             <Link href="/blogs" className="mt-4 inline-block">
                 <Button variant="link">Quay lại danh sách</Button>
             </Link>
         </div>
        );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
        {/* Nút quay lại */}
        <Link href="/blogs" className="text-sm text-primary hover:underline mb-4 inline-block">
         &larr; Xem tất cả bài viết
        </Link>

       <article> {/* Bọc nội dung chính bằng <article> */}
          {/* Tiêu đề bài viết */}
          <h1 className="text-3xl md:text-4xl font-bold mb-4 leading-tight tracking-tight">{blog.title}</h1>

          {/* Thông tin tác giả và ngày đăng */}
          <div className="flex items-center space-x-3 text-sm text-muted-foreground mb-6">
            <Avatar className="h-10 w-10 border">
              <AvatarImage src={blog.author.avatarUrl || undefined} alt={blog.author.fullName || blog.author.email} />
              <AvatarFallback>
                {blog.author.fullName?.charAt(0).toUpperCase() || blog.author.email.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium text-foreground">{blog.author.fullName || blog.author.email}</p>
              <p>Đăng vào {formatDateLong(blog.createdAt)}</p>
              {blog.createdAt !== blog.updatedAt && (
                 <p className="text-xs italic">Cập nhật: {formatDateLong(blog.updatedAt)}</p>
              )}
            </div>
          </div>

          <Separator className="my-6" />

          {/* Nội dung bài viết */}
          <div
             className="prose prose-lg dark:prose-invert max-w-none"
             // !!! CẢNH BÁO BẢO MẬT XSS !!!
             dangerouslySetInnerHTML={{ __html: blog.content }}
            />
        </article>

        <Separator className="my-8" />

        {/* === Phần Bình Luận === */}
        <section aria-labelledby="comment-heading"> {/* Section cho bình luận */}
            <h2 id="comment-heading" className="text-2xl font-semibold mb-6">
                Bình luận ({blog.Comment.length})
            </h2>

             {/* --- Form Thêm Bình Luận --- */}
             {/* !!! Nhớ kiểm tra đăng nhập trước khi hiển thị form này !!! */}
             <form onSubmit={handleCommentSubmit} className="mb-8">
                 <Label htmlFor="commentContent" className="text-base font-medium mb-2 block">Để lại bình luận</Label>
                 <Textarea
                     id="commentContent"
                     placeholder="Suy nghĩ của bạn..."
                     value={commentContent}
                     onChange={(e) => setCommentContent(e.target.value)}
                     rows={4}
                     required
                     disabled={isSubmitting}
                     className="mb-3"
                 />
                  {submitError && (
                     <Alert variant="destructive" className="mb-3">
                         <Terminal className="h-4 w-4" />
                         <AlertTitle>Lỗi</AlertTitle>
                         <AlertDescription>{submitError}</AlertDescription>
                     </Alert>
                 )}
                 <Button type="submit" disabled={isSubmitting || !commentContent.trim()}>
                     {isSubmitting ? 'Đang gửi...' : 'Gửi bình luận'}
                 </Button>
             </form>
             {/* ----------------------------- */}


            {/* --- Danh sách Bình Luận --- */}
            <div className="space-y-5">
                 {blog.Comment.length > 0 ? (
                 blog.Comment.map((comment) => (
                     <Card key={comment.id} className="p-0 overflow-hidden"> {/* Bỏ padding mặc định nếu cần */}
                         <CardHeader className="flex flex-row items-start space-x-3 bg-muted/50 p-4 border-b">
                            <Avatar className="h-8 w-8 border">
                                <AvatarImage src={comment.author?.avatarUrl || undefined} alt={comment.author?.fullName || comment.author?.email}/>
                                <AvatarFallback>{comment.author?.fullName?.charAt(0).toUpperCase() || 'A'}</AvatarFallback>
                            </Avatar>
                             <div className='flex-1'>
                                 <p className="text-sm font-semibold text-foreground">
                                     {comment.author?.fullName || comment.author?.email || 'Người dùng ẩn danh'}
                                 </p>
                                 <p className="text-xs text-muted-foreground">
                                     {formatDateLong(comment.createdAt)}
                                 </p>
                             </div>
                         </CardHeader>
                         <CardContent className="p-4 text-sm">
                             <p>{comment.content}</p>
                         </CardContent>
                     </Card>
                 ))
                 ) : (
                 <p className="text-center text-muted-foreground py-4">Chưa có bình luận nào.</p>
                 )}
             </div>
             {/* ----------------------------- */}
         </section>
    </div>
  );
}