// components/chat/ChatProvider.tsx
"use client";

import React, { useState, useEffect, useContext, createContext, ReactNode } from 'react';
import { StreamChat } from 'stream-chat'; // Chỉ cần StreamChat từ core library
import { Chat } from 'stream-chat-react'; // Component Chat từ react library
import 'stream-chat-react/dist/css/v2/index.css'; // Import CSS Stream V2

// Kiểu dữ liệu user trả về từ API /api/me của bạn
interface AppUser {
    id: string;
    username?: string | null; // Thêm username nếu API trả về
    fullName: string | null; // fullName có thể null
    email: string;
    role: string;
    avatarUrl?: string | null;
}

interface ChatContextProps {
  chatClient: StreamChat | null;
  currentUser: AppUser | null;
  isConnecting: boolean; // Trạng thái đang kết nối Stream + lấy user
}

const ChatContext = createContext<ChatContextProps>({
  chatClient: null,
  currentUser: null,
  isConnecting: true,
});

interface ChatProviderProps {
  children: ReactNode;
}

export const ChatProvider = ({ children }: ChatProviderProps) => {
  const [chatClient, setChatClient] = useState<StreamChat | null>(null);
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [isConnecting, setIsConnecting] = useState(true);
  const apiKey = process.env.NEXT_PUBLIC_STREAM_API_KEY;

  useEffect(() => {
    if (!apiKey) {
      console.error("Stream API Key is not configured in environment variables!");
      setIsConnecting(false);
      return;
    }

    const client = StreamChat.getInstance(apiKey);
    let isMounted = true; // Flag để tránh cập nhật state nếu component đã unmount
    let connectionAttempted = false;

    const initializeChat = async () => {
        if (connectionAttempted) return;
        connectionAttempted = true;
        if(!isMounted) return; // Kiểm tra nếu đã unmount
        setIsConnecting(true);
        setCurrentUser(null);
        setChatClient(null);

       console.log("ChatProvider: Step 1 - Fetching user from /api/me");
      try {
        // 1. Gọi API /api/me để lấy thông tin user hiện tại
        const meResponse = await fetch('/api/auth/me'); // Sử dụng API của bạn

        // Xử lý trường hợp chưa đăng nhập (API trả về 401 hoặc cấu trúc khác)
        if (meResponse.status === 401) {
             console.log("ChatProvider: User not authenticated (401 from /api/me).");
             if(isMounted) setIsConnecting(false);
             return; // Dừng lại nếu chưa đăng nhập
        }

        // Nếu không phải 401, kiểm tra xem có thành công không
        if (!meResponse.ok) {
            const errorData = await meResponse.json().catch(()=>({message: "Unknown error fetching user."}));
             console.error(`ChatProvider: Error fetching user from /api/me (${meResponse.status})`, errorData.message);
            throw new Error(errorData.message || `Failed to fetch user (${meResponse.status})`);
        }

        // API của bạn trả về user object trực tiếp
        const loggedInUser: AppUser = await meResponse.json();

        // Kiểm tra lại lần nữa nếu user thực sự có dữ liệu (phòng trường hợp API trả về {} hoặc null với status 200)
        if (!loggedInUser || !loggedInUser.id) {
            console.log("ChatProvider: No valid user data received from /api/me.");
            if(isMounted) setIsConnecting(false);
            return;
        }

        if(!isMounted) return;
        setCurrentUser(loggedInUser);
        console.log(`ChatProvider: Step 1 Success - User: ${loggedInUser.id}`);


        console.log("ChatProvider: Step 2 - Fetching Stream token for user:", loggedInUser.id);
        // 2. Lấy Stream token (API /api/chat/getstream-token vẫn cần thiết)
        const tokenResponse = await fetch('/api/chat/getstream-token');
        const tokenData = await tokenResponse.json();

        if (!tokenResponse.ok || !tokenData.token) {
           console.error("ChatProvider: Failed to fetch Stream token:", tokenData.message || `Status ${tokenResponse.status}`);
          throw new Error(tokenData.message || "Could not get chat token.");
        }

        const streamToken = tokenData.token;
        console.log("ChatProvider: Step 2 Success - Stream token received.");


        console.log("ChatProvider: Step 3 - Connecting to Stream Chat...");
        // 3. Connect user vào Stream Chat
        if(!isMounted) return; // Kiểm tra trước khi gọi hàm bất đồng bộ
        await client.connectUser({ id: loggedInUser.id }, streamToken);

        // Chỉ cập nhật state nếu component vẫn còn mounted
        if (isMounted) {
           console.log("ChatProvider: Step 3 Success - Stream user connected!");
           setChatClient(client);
        } else {
           // Nếu component unmount trong lúc đang connect, disconnect ngay
           console.log("ChatProvider: Component unmounted during connection, disconnecting...");
           client.disconnectUser().catch(err => console.error("Error disconnecting on unmount:", err));
        }

      } catch (error) {
        console.error("ChatProvider: Error initializing chat connection:", error);
        if (isMounted) {
            setCurrentUser(null);
            setChatClient(null);
            // Có thể set một state lỗi ở đây để hiển thị thông báo
        }
      } finally {
        if (isMounted) {
            setIsConnecting(false);
        }
      }
    };

    initializeChat();

    // Cleanup function
    return () => {
      isMounted = false; // Đánh dấu component đã unmount
      if (chatClient) {
        console.log("ChatProvider: Disconnecting Stream user on cleanup...");
        // Không cần gọi setChatClient(null) ở đây vì state sẽ bị hủy
        chatClient.disconnectUser().catch(err => console.error("Error disconnecting on cleanup:", err));
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiKey]); // Chỉ chạy 1 lần khi mount

  return (
    <ChatContext.Provider value={{ chatClient, currentUser, isConnecting }}>
      {chatClient ? (
        // Cung cấp client đã kết nối cho các component con của Stream
        <Chat client={chatClient} theme="str-chat__theme-light">
          {children}
        </Chat>
      ) : (
        // Vẫn render children ngay cả khi chưa kết nối chat
        // Các component con có thể dùng isConnecting để hiển thị loading nếu cần
        children
      )}
    </ChatContext.Provider>
  );
};

export const useChatContext = () => useContext(ChatContext);