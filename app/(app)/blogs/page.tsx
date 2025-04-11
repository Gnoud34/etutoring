// 'use client';
// import { useEffect, useState } from 'react';

// export default function BlogsPage() {
//   const [blogs, setBlogs] = useState([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     fetch('/api/blogs')
//       .then(res => res.json())
//       .then(data => {
//         setBlogs(data);
//         setLoading(false);
//       })
//       .catch(err => {
//         console.error('Error fetching blogs:', err);
//         setLoading(false);
//       });
//   }, []);

//   if (loading) return <p>Loading...</p>;

//   return (
//     <div>
//       <h1>Blogs</h1>
//       <pre>{JSON.stringify(blogs, null, 2)}</pre>
//     </div>
//   );
// }

// app/blogs/page.tsx
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PlusCircle } from "lucide-react";

// Định nghĩa Type cho dữ liệu Blog (Giữ nguyên như trước)
interface Author {
  id: string;
  fullName: string | null;
  email: string;
  avatarUrl: string | null;
}

interface BlogListItem {
  // Đổi tên để phân biệt với BlogDetail
  id: string;
  title: string;
  // Giả sử bạn chỉ lấy một đoạn ngắn content hoặc excerpt ở đây
  content: string; // Hoặc excerpt: string;
  createdAt: string;
  author: Author;
  imageUrl: string | null;
  _count: {
    Comment: number;
  };
}

export default function BlogsListPage() {
  const [blogs, setBlogs] = useState<BlogListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBlogs = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/blogs"); // API lấy danh sách
        if (!res.ok) {
          throw new Error(`Lỗi mạng: ${res.status} ${res.statusText}`);
        }
        const data = await res.json();
        if (data.success && Array.isArray(data.data)) {
          setBlogs(data.data);
        } else {
          throw new Error(data.message || "Định dạng dữ liệu API không đúng.");
        }
      } catch (err: unknown) {
        console.error("Error fetching blogs:", err);
        setError(
          err instanceof Error
            ? err.message
            : "Đã xảy ra lỗi khi tải danh sách blog."
        );
      } finally {
        setLoading(false);
      }
    };
    fetchBlogs();
  }, []);

  // Hàm định dạng ngày tháng đơn giản
  const formatDateShort = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("vi-VN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // === Render Loading State ===
  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <h1 className="text-3xl font-bold mb-6">Đang tải bài viết...</h1>
        <div className="space-y-6">
          {Array.from({ length: 5 }).map((_, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: <explanation>
            <Card key={index}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-full mb-1" />
                <Skeleton className="h-4 w-full mb-1" />
                <Skeleton className="h-4 w-2/3" />
              </CardContent>
              <CardFooter>
                <Skeleton className="h-4 w-1/4" />
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // === Render Error State ===
  if (error) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-3xl font-bold mb-4 text-red-600">
          Oops! Đã có lỗi
        </h1>
        <p className="text-red-500 mb-4">{error}</p>
        <Button onClick={() => window.location.reload()}>Thử lại</Button>
      </div>
    );
  }

  // === Render Blog List ===
  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
        <h1 className="text-2xl lg:text-3xl font-semibold">Blog</h1>
        <Button asChild>
          <Link href="/blogs/upload">
            <PlusCircle className="mr-2 h-4 w-4" /> Create a new blog
          </Link>
        </Button>
      </div>
      {blogs.length === 0 ? (
        <p className="text-center text-gray-500">
          Chưa có bài viết nào được đăng.
        </p>
      ) : (
        <div className="space-y-6">
          {blogs.map((blog) => (
            <Link
              key={blog.id}
              href={`/blogs/${blog.id}`} // Link đến trang chi tiết
              passHref
              legacyBehavior
            >
              {/* biome-ignore lint/a11y/useValidAnchor: <explanation> */}
              <a className="block group">
                {" "}
                {/* Dùng <a> với legacyBehavior */}
                <Card className="transition-all duration-200 ease-in-out group-hover:border-primary group-hover:shadow-md">
                  <CardHeader>
                    <CardTitle className="text-xl group-hover:text-primary text-primary">
                      {blog.title || "Tiêu đề không xác định"}
                    </CardTitle>
                    <CardDescription>
                      Author:{" "}
                      {blog.author?.fullName ||
                        blog.author?.email ||
                        "Tác giả ẩn danh"}{" "}
                      - {formatDateShort(blog.createdAt)}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground line-clamp-3">
                      {/* Hiển thị excerpt hoặc cắt bớt content */}
                      {blog.content
                        ? `${blog.content.substring(0, 150)}...`
                        : "Nội dung đang cập nhật..."}
                    </p>
                  </CardContent>
                  <CardFooter>
                    <p className="text-xs text-muted-foreground">
                      {blog._count.Comment} bình luận
                    </p>
                  </CardFooter>
                  {blog.imageUrl && (
                    <img
                      src={blog.imageUrl}
                      alt={blog.title}
                      className=" py-2 px-2 rounded-xl w-full h-full object-cover rounded-lg"
                    />
                  )}
                </Card>
              </a>
            </Link>
          ))}
          {/* TODO: Thêm Pagination nếu danh sách quá dài */}
        </div>
      )}
    </div>
  );
}
