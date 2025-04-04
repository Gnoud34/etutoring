// "use client";

// import { useState } from "react";
// import ChatList from "@/components/client/ChatList";
// import Chat from "@/components/client/Chat";

// export default function ChatPage() {
//   const userId = "user_123"; // Lấy từ session
//   const [receiverId, setReceiverId] = useState<string | null>(null);

//   return (
//     <div className="flex h-screen">
//       <ChatList userId={userId} onSelectChat={setReceiverId} />
//       <Chat senderId={userId} receiverId={receiverId} />
//     </div>
//   );
// }
