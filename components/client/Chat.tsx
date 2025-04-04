// // src/components/client/Chat.tsx
// "use client";

// import { useEffect, useState, useCallback, useRef } from "react";

// // Định nghĩa kiểu Message khớp với dữ liệu API trả về (có thể có sender)
// interface Message {
//   id: string;
//   senderId: string;
//   receiverId: string;
//   content: string;
//   sentAt: string; // Giữ dạng string hoặc parse thành Date nếu cần xử lý
//   sender?: { // API GET có include thông tin này
//     id: string;
//     fullName?: string | null;
//     avatarUrl?: string | null;
//   };
// }

// // Kiểu dữ liệu phản hồi từ API GET
// interface FetchMessagesResponse {
//   items: Message[];
//   nextCursor: string | null;
// }

// // Props mới: chỉ cần ID người đăng nhập và ID người nhận
// interface ChatProps {
//   loggedInUserId: string;
//   receiverId: string | null; // ID của người đang chat cùng
//   receiverInfo?: { // Thông tin người nhận để hiển thị (tùy chọn)
//      fullName?: string | null;
//      avatarUrl?: string | null;
//   }
// }

// export default function Chat({ loggedInUserId, receiverId, receiverInfo }: ChatProps) {
//   const [messages, setMessages] = useState<Message[]>([]);
//   const [newMessage, setNewMessage] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const messagesEndRef = useRef<HTMLDivElement | null>(null); // Ref để scroll xuống cuối

//   // --- Hàm Fetch tin nhắn sử dụng API ---
//   const fetchMessages = useCallback(async () => {
//     // Nếu không có người nhận được chọn, reset state
//     if (!receiverId) {
//       setMessages([]);
//       setError(null);
//       setLoading(false);
//       return;
//     }

//     console.log(`Workspaceing messages for receiver: ${receiverId}`);
//     setLoading(true);
//     setError(null); // Reset lỗi trước khi fetch

//     try {
//       // Gọi API GET, truyền receiverId qua query params
//       // Có thể thêm limit và cursor nếu cần phân trang
//       const response = await fetch(`/api/messages?receiverId=${receiverId}&limit=50`); // Lấy 50 tin nhắn gần nhất

//       if (!response.ok) {
//         let errorMsg = `Lỗi ${response.status}`;
//         try {
//           const errData = await response.json();
//           errorMsg = errData.error || errData.message || errorMsg;
//         } catch (e) { /* Không parse được lỗi */ }
//         throw new Error(errorMsg);
//       }

//       const data: FetchMessagesResponse = await response.json();
//       console.log(`Workspaceed ${data.items.length} messages.`);
//       // API trả về items đã được reverse (cũ nhất trước), phù hợp để hiển thị
//       setMessages(data.items || []);

//     } catch (err) {
//       const errorMessage = err instanceof Error ? err.message : "Không thể tải tin nhắn.";
//       console.error("Lỗi khi fetch tin nhắn:", err);
//       setError(errorMessage);
//       setMessages([]); // Xóa tin nhắn khi có lỗi
//     } finally {
//       setLoading(false);
//     }
//   }, [receiverId]); // Chỉ phụ thuộc vào receiverId

//   // --- useEffect để fetch tin nhắn ban đầu ---
//   useEffect(() => {
//     fetchMessages();
//     // Không còn Supabase subscription ở đây
//   }, [fetchMessages]); // Chạy khi fetchMessages (tức là receiverId) thay đổi

//   // --- Hàm gửi tin nhắn sử dụng API ---
//   const sendMessage = async (e?: React.FormEvent) => {
//     if (e) e.preventDefault(); // Ngăn form submit nếu dùng trong form
//     if (!newMessage.trim() || !receiverId || !loggedInUserId) return;

//     const contentToSend = newMessage;
//     const tempId = `temp-${Date.now()}`; // ID tạm thời cho optimistic update

//     // Thông tin tin nhắn tạm thời để hiển thị ngay lập tức
//     const optimisticMessage: Message = {
//       id: tempId,
//       senderId: loggedInUserId,
//       receiverId: receiverId,
//       content: contentToSend,
//       sentAt: new Date().toISOString(),
//       // Có thể thêm thông tin sender nếu có sẵn
//     };

//     // 1. Cập nhật giao diện ngay lập tức (Optimistic Update)
//     setMessages(prev => [...prev, optimisticMessage]);
//     setNewMessage(""); // Xóa input

//     try {
//       // 2. Gọi API POST để gửi tin nhắn thực sự
//       const response = await fetch('/api/messages', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         // Body chứa receiverId và content
//         body: JSON.stringify({ receiverId: receiverId, content: contentToSend }),
//       });

//       const responseBody = await response.json(); // Đọc body dù thành công hay thất bại

//       if (!response.ok) {
//         // Lấy lỗi từ API response nếu có
//         const errorMsg = responseBody.error || responseBody.message || `Lỗi ${response.status}`;
//         throw new Error(errorMsg);
//       }

//       // 3. Thành công: Thay thế tin nhắn tạm bằng tin nhắn thật từ server
//       const actualNewMessage: Message = responseBody;
//       setMessages(prev =>
//         prev.map(msg => (msg.id === tempId ? actualNewMessage : msg))
//       );

//     } catch (err) {
//       const errorMessage = err instanceof Error ? err.message : "Không thể gửi tin nhắn.";
//       console.error("Lỗi khi gửi tin nhắn:", err);
//       setError(`Lỗi gửi: ${errorMessage}`); // Hiển thị lỗi gửi

//       // 4. Thất bại: Xóa tin nhắn tạm khỏi danh sách
//       setMessages(prev => prev.filter(msg => msg.id !== tempId));
//       // Khôi phục lại nội dung vào ô input để người dùng thử lại
//       setNewMessage(contentToSend);
//     }
//   };

//   // --- useEffect để scroll xuống cuối khi có tin nhắn mới ---
//   useEffect(() => {
//     messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   }, [messages]); // Chạy mỗi khi messages thay đổi

//   // --- Render giao diện ---
//   return (
//     <div className="w-full md:w-2/3 p-4 flex flex-col h-full bg-white">
//       {/* Header hiển thị thông tin người nhận (nếu có) */}
//       {receiverInfo && receiverId && (
//          <div className="flex items-center p-2 border-b mb-4 bg-gray-50 rounded-t-md">
//             {receiverInfo.avatarUrl ? (
//                <img src={receiverInfo.avatarUrl} alt={receiverInfo.fullName || 'Avatar'} className="w-8 h-8 rounded-full mr-2 object-cover"/>
//             ) : (
//                 <div className="w-8 h-8 bg-gray-300 rounded-full mr-2 flex items-center justify-center">
//                    <span className="text-sm font-medium text-gray-600">
//                       {(receiverInfo.fullName || "?").charAt(0).toUpperCase()}
//                    </span>
//                 </div>
//             )}
//             <span className="font-semibold">{receiverInfo.fullName || 'Người nhận'}</span>
//          </div>
//       )}

//       {/* Khu vực hiển thị tin nhắn */}
//       <div className="flex-grow overflow-y-auto border rounded-md mb-4 p-3 space-y-2 bg-gray-100 min-h-[200px] md:min-h-[300px]">
//         {loading ? (
//           <p className="text-center text-gray-500">Đang tải tin nhắn...</p>
//         ) : error && messages.length === 0 ? ( // Chỉ hiển thị lỗi fetch ban đầu nếu không có tin nhắn nào
//            <p className="text-center text-red-500">Lỗi: {error}</p>
//         ) : !receiverId ? (
//           <p className="text-center text-gray-500">Chọn một cuộc trò chuyện để bắt đầu</p>
//         ) : messages.length === 0 && !loading ? (
//            <p className="text-center text-gray-500">Chưa có tin nhắn nào. Hãy gửi lời chào!</p>
//         ) : (
//           messages.map((msg) => (
//             <div
//               key={msg.id} // Sử dụng ID thật hoặc ID tạm thời
//               className={`flex ${
//                 msg.senderId === loggedInUserId ? "justify-end" : "justify-start"
//               }`}
//             >
//               <div
//                 className={`p-2 px-3 max-w-[70%] rounded-lg shadow-sm ${
//                   msg.senderId === loggedInUserId
//                     ? "bg-blue-500 text-white" // Tin nhắn gửi đi
//                     : "bg-white text-gray-800" // Tin nhắn nhận được
//                 } ${msg.id.startsWith('temp-') ? 'opacity-70' : ''}` } // Làm mờ tin nhắn tạm
//               >
//                 {msg.content}
//                 {/* Có thể thêm timestamp ở đây */}
//                 {/* <span className="text-xs opacity-70 block mt-1 text-right">
//                     {new Date(msg.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
//                 </span> */}
//               </div>
//             </div>
//           ))
//         )}
//         {/* Phần tử trống để scroll xuống cuối */}
//         <div ref={messagesEndRef} />
//       </div>

//         {/* Hiển thị lỗi gửi tin nhắn (nếu có) */}
//         {error && !loading && messages.length > 0 && ( // Hiển thị lỗi gửi nếu có tin nhắn
//              <p className="text-xs text-red-500 mb-1 text-center">{error}</p>
//         )}

//       {/* Khu vực nhập tin nhắn */}
//       {receiverId && ( // Chỉ hiển thị ô nhập nếu đã chọn người nhận
//         <form onSubmit={sendMessage} className="flex items-center">
//           <input
//             type="text"
//             value={newMessage}
//             onChange={(e) => {
//                  setNewMessage(e.target.value);
//                  if(error) setError(null); // Xóa lỗi khi người dùng bắt đầu gõ lại
//             }}
//             placeholder="Nhập tin nhắn..."
//             className="flex-1 border border-gray-300 rounded-l-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent"
//             disabled={!receiverId} // Disable nếu chưa chọn người nhận
//           />
//           <button
//             type="submit" // Type submit để có thể gửi bằng Enter
//             disabled={!newMessage.trim() || !receiverId} // Disable nếu input trống
//             className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-r-md transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
//           >
//             Gửi
//           </button>
//         </form>
//       )}
//     </div>
//   );
// }