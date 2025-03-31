"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  sentAt: string;
}

export default function Chat({ senderId, receiverId }: { senderId: string; receiverId: string | null }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");

  useEffect(() => {
    if (!receiverId) return;

    const fetchMessages = async () => {
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .or(`senderId.eq.${senderId},receiverId.eq.${senderId}`)
        .order("sentAt", { ascending: true });

      if (error) console.error("Lỗi lấy tin nhắn:", error);
      else setMessages(data || []);
    };

    fetchMessages();

    const subscription = supabase
      .channel("messages")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        (payload) => {
          const message: Message = {
            id: payload.new.id,
            senderId: payload.new.senderId,
            receiverId: payload.new.receiverId,
            content: payload.new.content,
            sentAt: payload.new.sentAt,
          };
          if (
            (message.senderId === senderId && message.receiverId === receiverId) ||
            (message.senderId === receiverId && message.receiverId === senderId)
          ) {
            setMessages((prev) => [...prev, message]);
          }
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [senderId, receiverId]);

  const sendMessage = async () => {
    if (!newMessage.trim() || !receiverId) return;

    const { error } = await supabase.from("messages").insert([
      {
        senderId,
        receiverId,
        content: newMessage,
        sentAt: new Date().toISOString(),
      },
    ]);

    if (error) console.error("Lỗi gửi tin nhắn:", error);
    else setNewMessage("");
  };

  return (
    <div className="w-2/3 p-4">
      {receiverId ? (
        <>
          <div className="h-80 overflow-y-auto border mb-4 p-2">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`p-2 my-1 rounded-md ${
                  msg.senderId === senderId ? "bg-blue-500 text-white self-end" : "bg-gray-200"
                }`}
              >
                {msg.content}
              </div>
            ))}
          </div>

          <div className="flex">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              className="flex-1 border rounded-l-md p-2"
            />
            {/* biome-ignore lint/a11y/useButtonType: <explanation> */}
            <button onClick={sendMessage} className="bg-blue-500 text-white px-4 rounded-r-md">
              Gửi
            </button>
          </div>
        </>
      ) : (
        <p className="text-center text-gray-500">Chọn một cuộc trò chuyện để bắt đầu</p>
      )}
    </div>
  );
}
