// app/chat/page.tsx
"use client";

import React, { useState } from "react"; // Bỏ useEffect nếu không dùng
import {
  Channel,
  ChannelHeader,
  ChannelList,
  MessageInput,
  MessageList,
  Thread,
  Window,
} from "stream-chat-react";
import { useChatContext } from "@/components/chat/ChatProvider";
import { UserSelection } from "@/components/chat/UserSelection";
import { Button } from "@/components/ui/button";
import { Menu, PlusCircle } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner"; // <<< 1. Import Spinner
import { Sheet, SheetTrigger, SheetContent, SheetTitle } from "@/components/ui/sheet";

// ... (interface ApiUser) ...

export default function ChatPage() {
  const { chatClient, currentUser, isConnecting } = useChatContext();
  const [isUserSelectorOpen, setIsUserSelectorOpen] = useState(false);

  const userId = currentUser?.id || "";
  const filters = { type: "messaging", members: { $in: [userId] } };
  const sort = { last_message_at: -1 };
  const options = { state: true, presence: true, limit: 10 };

  const handleStartNewChat = async (selectedUser: ApiUser) => {
    // ... (logic xử lý giữ nguyên) ...
    if (!chatClient || !currentUser || !selectedUser) {
      console.error("Chat client or user info missing.");
      return;
    }
    console.log(`Starting new chat with: ${selectedUser.id}`);
    try {
      const channel = chatClient.channel("messaging", {
        members: [currentUser.id, selectedUser.id],
      });
      await channel.watch();
      console.log(`Channel with ${selectedUser.id} created/watched.`);
    } catch (error) {
      console.error("Error starting new chat:", error);
    }
  };

  // --- PHẦN LOADING ---
  if (isConnecting) {
    // <<< 2. Thay thế text bằng Spinner >>>
    return (
      // Dùng flex để căn giữa spinner
      <div className="flex items-center justify-center h-[calc(100vh-80px)]">
        <LoadingSpinner size="lg" />{" "}
        {/* Chọn size lớn cho loading toàn trang */}
      </div>
    );
  }

  // --- PHẦN CHƯA ĐĂNG NHẬP / LỖI KẾT NỐI ---
  if (!chatClient || !currentUser) {
    return (
      <div className="p-4 text-center">
        Không thể tải chat. Vui lòng đăng nhập và thử lại.
      </div>
    );
  }

  // --- GIAO DIỆN CHAT CHÍNH ---
  return (
    <>
      <div className="flex h-[calc(100vh-80px)]">
        {/* Button nổi cho mobile để mở Sheet chứa danh sách kênh */}
        <div className="fixed top-30 right-2 z-10 md:hidden">
          <Sheet>
            <SheetTitle />
            <SheetTrigger asChild>
              <Button className="rounded-full w-12 h-12 flex items-center justify-center">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[85%] sm:w-[350px] p-0">
              <div className="flex flex-col h-full">
                <div className="p-2 border-b">
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => setIsUserSelectorOpen(true)}
                  >
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Tin nhắn mới
                  </Button>
                </div>
                <div className="flex-grow overflow-y-auto">
                  <ChannelList
                    filters={filters}
                    sort={sort}
                    options={options}
                  />
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>

        {/* Khung danh sách kênh chat - ẩn trên mobile, hiển thị trên tablet/desktop */}
        <div className="w-1/3 border-r hidden md:flex flex-col">
          <div className="p-2 border-b">
            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={() => setIsUserSelectorOpen(true)}
            >
              <PlusCircle className="mr-2 h-4 w-4" />
              Tin nhắn mới
            </Button>
          </div>
          <div className="flex-grow overflow-y-auto">
            <ChannelList filters={filters} sort={sort} options={options} />
          </div>
        </div>

        {/* Khung chat chi tiết - chiếm full width trên mobile */}
        <div className="w-full md:w-2/3 flex flex-col">
          <Channel>
            <Window>
              <ChannelHeader />
              <MessageList />
              <MessageInput />
            </Window>
            <Thread />
          </Channel>
        </div>
      </div>

      {/* Dialog chọn user */}
      <UserSelection
        open={isUserSelectorOpen}
        onOpenChange={setIsUserSelectorOpen}
        onSelectUser={handleStartNewChat}
      />
    </>
  );
}
