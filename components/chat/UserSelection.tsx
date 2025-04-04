"use client";

import React, { useState, useEffect } from "react";
import { DialogTitle } from "@/components/ui/dialog";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useChatContext } from "@/components/chat/ChatProvider";

interface ApiUser {
  id: string;
  fullName: string | null;
  avatarUrl?: string | null;
  email?: string;
}

interface UserSelectionProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectUser: (user: ApiUser) => void;
}

export function UserSelection({
  open,
  onOpenChange,
  onSelectUser,
}: UserSelectionProps) {
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { currentUser } = useChatContext();

  useEffect(() => {
    if (open) {
      const fetchUsers = async () => {
        setLoading(true);
        setError(null);
        try {
          const response = await fetch("/api/users");
          if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            throw new Error(
              errData.error || `Failed to fetch users (${response.status})`
            );
          }
          const data = await response.json();

          if (!data || !Array.isArray(data.users)) {
            throw new Error("Invalid user data format from API.");
          }

          const filteredUsers = currentUser
            ? data.users.filter((user: ApiUser) => user.id !== currentUser.id)
            : data.users;

          setUsers(filteredUsers);
        } catch (err) {
          const msg =
            err instanceof Error ? err.message : "Could not load users.";
          console.error("Error fetching users for chat:", msg);
          setError(msg);
        } finally {
          setLoading(false);
        }
      };
      fetchUsers();
    }
  }, [open, currentUser]);

  const handleSelect = (user: ApiUser) => {
    onSelectUser(user);
    onOpenChange(false);
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <DialogTitle className="text-lg font-semibold p-4 pb-2 border-b text-foreground">
        Start new chat
      </DialogTitle>
      <CommandInput placeholder="Tìm kiếm người dùng..." />
      <CommandList>
        {loading && <CommandEmpty>Loading user list...</CommandEmpty>}
        {!loading && error && (
          <CommandEmpty className="text-red-500">Error: {error}</CommandEmpty>
        )}
        {!loading && !error && users.length === 0 && (
          <CommandEmpty>No user found.</CommandEmpty>
        )}
        {!loading && !error && (
          <CommandGroup heading="Gợi ý">
            {users.map((user) => (
              <CommandItem
                key={user.id}
                value={`${user.fullName || ""} ${user.email || ""} ${user.id}`}
                onSelect={() => handleSelect(user)}
                className="flex items-center space-x-2 cursor-pointer"
              >
                <Avatar className="h-6 w-6">
                  <AvatarImage
                    src={user.avatarUrl || undefined}
                    alt={user.fullName || user.id}
                  />
                  <AvatarFallback>
                    {(user.fullName || "?").charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="truncate">
                  {user.fullName || `User ${user.id.substring(0, 6)}`}
                </span>
                {user.email && (
                  <span className="text-xs text-muted-foreground truncate ml-auto">
                    {user.email}
                  </span>
                )}
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </CommandDialog>
  );
}
