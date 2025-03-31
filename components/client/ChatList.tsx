"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

interface ChatListProps {
  userId: string;
  onSelectChat: (receiverId: string, receiverInfo: UserInfo) => void;
}

interface UserInfo {
  id: string;
  fullName: string;
  username: string;
  avatarUrl?: string;
}

export default function ChatList({ userId, onSelectChat }: ChatListProps) {
  const [chats, setChats] = useState<UserInfo[]>([]);
  const [users, setUsers] = useState<UserInfo[]>([]);
  const [showUsers, setShowUsers] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchChats = async () => {
      setLoading(true);
      setError(null);
      try {
        // Kiểm tra nếu userId không hợp lệ
        if (!userId) {
          throw new Error("ID người dùng không hợp lệ");
        }

        // Lấy tất cả các tin nhắn mà người dùng hiện tại đã gửi hoặc nhận
        const { data, error: messagesError } = await supabase
          .from("messages")
          .select("senderId, receiverId")
          .or(`senderId.eq.${userId},receiverId.eq.${userId}`);

        if (messagesError) {
          console.error("Lỗi khi lấy tin nhắn:", messagesError);
          setError(`Không thể tải tin nhắn: ${messagesError.message}`);
          setLoading(false);
          return;
        }

        // Lọc ra các ID người dùng đã trò chuyện với người dùng hiện tại
        const chatPartnerIds = new Set<string>();
        if (data && data.length > 0) {
          data.forEach((msg) => {
            const chatPartnerId = msg.senderId === userId ? msg.receiverId : msg.senderId;
            chatPartnerIds.add(chatPartnerId);
          });
        }

        // Lấy thông tin của các người dùng đã trò chuyện
        if (chatPartnerIds.size > 0) {
          const { data: userData, error: userError } = await supabase
            .from("users")
            .select("id, fullName, username, avatarUrl")
            .in("id", Array.from(chatPartnerIds));

          if (userError) {
            console.error("Lỗi khi lấy thông tin người dùng:", userError);
            setError(`Không thể tải thông tin người dùng: ${userError.message}`);
          } else {
            setChats(userData || []);
          }
        } else {
          // Nếu không có cuộc trò chuyện nào, đặt danh sách chat thành mảng rỗng
          setChats([]);
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Lỗi không xác định";
        console.error("Lỗi khi tải danh sách chat:", errorMessage);
        setError(`Đã xảy ra lỗi: ${errorMessage}`);
      }
      setLoading(false);
    };

    if (userId) {
      fetchChats();

      // Lắng nghe tin nhắn mới
      const subscription = supabase
        .channel("messages-changes")
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "messages" },
          (payload) => {
            // Chỉ cập nhật nếu tin nhắn liên quan đến người dùng hiện tại
            const newMessage = payload.new as any;
            if (newMessage && (newMessage.senderId === userId || newMessage.receiverId === userId)) {
              fetchChats();
            }
          }
        )
        .subscribe();

      return () => {
        subscription.unsubscribe();
      };
    }
  }, [userId]);

  const fetchUsers = async () => {
    setShowUsers(true);
    setError(null);
    try {
      // Kiểm tra nếu userId không hợp lệ
      if (!userId) {
        throw new Error("ID người dùng không hợp lệ");
      }

      // Hiển thị chi tiết query để debug
      console.log("Đang truy vấn users với userId:", userId);
      
      // Lấy danh sách người dùng trực tiếp từ Supabase
      const { data, error: userError } = await supabase
        .from("users")
        .select("id, fullName, username, avatarUrl")
        .neq("id", userId);

      if (userError) {
        console.error("Lỗi Supabase khi lấy danh sách user:", userError);
        throw new Error(`Lỗi Supabase: ${userError.message}`);
      }
      
      if (!data) {
        throw new Error("Không nhận được dữ liệu từ Supabase");
      }
      
      console.log("Nhận được danh sách users:", data.length);
      
      // Lọc bỏ những người đã có trong danh sách chat
      const filteredUsers = data.filter((user) => 
        !chats.some(chat => chat.id === user.id)
      );
      
      setUsers(filteredUsers);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error("Lỗi chi tiết khi lấy danh sách user:", error);
      setError(`Không thể tải danh sách người dùng: ${errorMessage}`);
      setUsers([]);
    }
  };

  const startChat = (receiverId: string, receiverInfo: UserInfo) => {
    setShowUsers(false);
    setError(null);
    
    // Thêm người dùng vào danh sách chat nếu chưa có
    if (!chats.some((chat) => chat.id === receiverId)) {
      setChats((prev) => [...prev, receiverInfo]);
    }
    
    // Thông báo cho component cha về việc chọn chat
    onSelectChat(receiverId, receiverInfo);
  };

  return (
    <div className="w-1/3 border-r p-4">
      <button
        onClick={fetchUsers}
        className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded w-full mb-4 transition-colors"
        disabled={loading}
      >
        {loading ? "Đang tải..." : "+ Tạo tin nhắn mới"}
      </button>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          <p className="text-sm">{error}</p>
        </div>
      )}

      {showUsers && (
        <div className="bg-white p-2 border rounded mb-4 max-h-60 overflow-y-auto">
          {users.length > 0 ? (
            users.map((user) => (
              <button
                key={user.id}
                onClick={() => startChat(user.id, user)}
                className="block w-full text-left p-2 border rounded mb-2 hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center">
                  {user.avatarUrl ? (
                    <img 
                      src={user.avatarUrl} 
                      alt={user.fullName || user.username} 
                      className="w-8 h-8 rounded-full mr-2 object-cover"
                    />
                  ) : (
                    <div className="w-8 h-8 bg-gray-300 rounded-full mr-2 flex items-center justify-center">
                      <span className="text-sm">{(user.fullName || user.username || "?").charAt(0).toUpperCase()}</span>
                    </div>
                  )}
                  <div>
                    <div className="font-semibold">{user.fullName || "Không có tên"}</div>
                    {user.username && <div className="text-sm text-gray-500">@{user.username}</div>}
                  </div>
                </div>
              </button>
            ))
          ) : (
            <p className="text-center text-gray-500 p-2">Không có người dùng mới</p>
          )}
        </div>
      )}

      <div className="mb-4">
        <h2 className="text-lg font-bold mb-2">Đoạn chat</h2>
        {loading ? (
          <p className="text-center text-gray-500">Đang tải...</p>
        ) : chats.length > 0 ? (
          chats.map((chat) => (
            <button
              key={chat.id}
              onClick={() => onSelectChat(chat.id, chat)}
              className="block w-full text-left p-2 border rounded mb-2 hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-center">
                {chat.avatarUrl ? (
                  <img 
                    src={chat.avatarUrl} 
                    alt={chat.fullName || chat.username} 
                    className="w-8 h-8 rounded-full mr-2 object-cover"
                  />
                ) : (
                  <div className="w-8 h-8 bg-gray-300 rounded-full mr-2 flex items-center justify-center">
                    <span className="text-sm">{(chat.fullName || chat.username || "?").charAt(0).toUpperCase()}</span>
                  </div>
                )}
                <div>
                  <div className="font-semibold">{chat.fullName || "Không có tên"}</div>
                  {chat.username && <div className="text-sm text-gray-500">@{chat.username}</div>}
                </div>
              </div>
            </button>
          ))
        ) : (
          <p className="text-center text-gray-500">Chưa có đoạn chat nào</p>
        )}
      </div>
    </div>
  );
}