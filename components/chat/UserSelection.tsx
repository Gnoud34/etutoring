"use client";

import React, { useState, useEffect } from 'react';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"; // Import từ Shadcn/UI
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"; // Import từ Shadcn/UI
import { useChatContext } from '@/components/chat/ChatProvider'; // Lấy thông tin user hiện tại

// Định nghĩa kiểu User trả về từ API /api/users
interface ApiUser {
  id: string;
  fullName: string | null;
  avatarUrl?: string | null;
  email?: string; // Thêm các trường khác nếu cần hiển thị
}

interface UserSelectionProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectUser: (user: ApiUser) => void; // Callback khi chọn user
}

export function UserSelection({ open, onOpenChange, onSelectUser }: UserSelectionProps) {
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { currentUser } = useChatContext(); // Lấy user đang đăng nhập để loại trừ

  useEffect(() => {
    if (open) {
      const fetchUsers = async () => {
        setLoading(true);
        setError(null);
        try {
          const response = await fetch('/api/users'); // Gọi API lấy tất cả user
          if (!response.ok) {
             const errData = await response.json().catch(()=>({}));
            throw new Error(errData.error || `Failed to fetch users (${response.status})`);
          }
          const data = await response.json();

          if (!data || !Array.isArray(data.users)) {
             throw new Error("Invalid user data format from API.");
          }

          // Lọc bỏ user hiện tại khỏi danh sách
          const filteredUsers = currentUser
            ? data.users.filter((user: ApiUser) => user.id !== currentUser.id)
            : data.users; // Nếu chưa có currentUser thì hiển thị hết (nên có)

          setUsers(filteredUsers);
        } catch (err) {
          const msg = err instanceof Error ? err.message : "Could not load users.";
          console.error("Error fetching users for chat:", msg);
          setError(msg);
        } finally {
          setLoading(false);
        }
      };
      fetchUsers();
    }
  }, [open, currentUser]); // Fetch lại nếu mở dialog hoặc user thay đổi

  const handleSelect = (user: ApiUser) => {
    onSelectUser(user);
    onOpenChange(false); // Tự động đóng dialog sau khi chọn
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder="Tìm kiếm người dùng..." />
      <CommandList>
        {loading && <CommandEmpty>Đang tải danh sách...</CommandEmpty>}
        {!loading && error && <CommandEmpty className='text-red-500'>Lỗi: {error}</CommandEmpty>}
        {!loading && !error && users.length === 0 && <CommandEmpty>Không tìm thấy người dùng nào.</CommandEmpty>}
        {!loading && !error && (
           <CommandGroup heading="Gợi ý">
            {users.map((user) => (
              <CommandItem
                key={user.id}
                value={`${user.fullName || ''} ${user.email || ''} ${user.id}`} // Giá trị để tìm kiếm
                onSelect={() => handleSelect(user)}
                className="flex items-center space-x-2 cursor-pointer"
              >
                <Avatar className="h-6 w-6">
                  <AvatarImage src={user.avatarUrl || undefined} alt={user.fullName || user.id} />
                  <AvatarFallback>
                    {(user.fullName || "?").charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="truncate">{user.fullName || `User ${user.id.substring(0, 6)}`}</span>
                {user.email && <span className='text-xs text-muted-foreground truncate ml-auto'>{user.email}</span>}
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </CommandDialog>
  );
}