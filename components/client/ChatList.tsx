// "use client";

// import { useEffect, useState, useCallback } from "react";
// import { supabase } from "@/lib/supabase"; 

// interface UserInfo {
//   id: string;
//   fullName: string | null; 
//   username?: string | null; 
//   avatarUrl?: string | null; 
// }

// interface ChatListProps {
//   userId: string; 
//   onSelectChat: (receiverId: string, receiverInfo: UserInfo) => void; 
// }

// export default function ChatList({ userId, onSelectChat }: ChatListProps) {
//   const [chats, setChats] = useState<UserInfo[]>([]); 
//   const [users, setUsers] = useState<UserInfo[]>([]); 
//   const [showUsers, setShowUsers] = useState(false); 
//   const [loadingChats, setLoadingChats] = useState(true); 
//   const [loadingUsers, setLoadingUsers] = useState(false); 
//   const [error, setError] = useState<string | null>(null); 

//   // --- Hàm fetch danh sách chat ban đầu (dùng Supabase) ---
//   const fetchChats = useCallback(async () => {
//     console.log("Fetching initial chats for user:", userId);
//     setLoadingChats(true);
//     setError(null);
//     try {
//       if (!userId) {
//         throw new Error("ID người dùng không hợp lệ");
//       }

//       // 1. Lấy các tin nhắn liên quan đến user hiện tại
//       const { data: messagesData, error: messagesError } = await supabase
//         .from("messages")
//         .select("senderId, receiverId")
//         .or(`senderId.eq.${userId},receiverId.eq.${userId}`);

//       if (messagesError) {
//         console.error("Lỗi khi lấy tin nhắn:", messagesError);
//         throw new Error(`Không thể tải tin nhắn: ${messagesError.message}`);
//       }

//       // 2. Tập hợp ID của các đối tác chat
//       const chatPartnerIds = new Set<string>();
//       if (messagesData && messagesData.length > 0) {
//         messagesData.forEach((msg) => {
//           const partnerId = msg.senderId === userId ? msg.receiverId : msg.senderId;
//           // Đảm bảo partnerId hợp lệ trước khi thêm
//           if (partnerId && typeof partnerId === 'string') {
//             chatPartnerIds.add(partnerId);
//           }
//         });
//       } else {
//         console.log("Không tìm thấy tin nhắn nào.");
//          setChats([]); // Không có tin nhắn -> không có chat
//          setLoadingChats(false);
//          return; // Dừng sớm nếu không có tin nhắn
//       }


//       // 3. Lấy thông tin chi tiết của các đối tác chat
//       if (chatPartnerIds.size > 0) {
//          const partnerIdArray = Array.from(chatPartnerIds);
//          console.log("Fetching user info for partners:", partnerIdArray);
//         const { data: userData, error: userError } = await supabase
//           .from("users") // Giả sử bảng user của bạn tên là 'users' trong Supabase
//           .select("id, fullName, username, avatarUrl") // Lấy các trường cần thiết
//           .in("id", partnerIdArray);

//         if (userError) {
//           console.error("Lỗi khi lấy thông tin người dùng chat:", userError);
//           throw new Error(`Không thể tải thông tin người dùng: ${userError.message}`);
//         }

//          console.log("User data fetched:", userData);
//         // Đảm bảo userData là một mảng trước khi set state
//         setChats(userData || []);
//       } else {
//         // Không có partner ID hợp lệ nào được tìm thấy
//         setChats([]);
//       }

//     } catch (error) {
//       const errorMessage = error instanceof Error ? error.message : "Lỗi không xác định";
//       console.error("Lỗi khi tải danh sách chat:", errorMessage);
//       setError(`Đã xảy ra lỗi khi tải đoạn chat: ${errorMessage}`);
//       setChats([]); // Reset state khi có lỗi
//     } finally {
//       setLoadingChats(false);
//     }
//   // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [userId]); // Chỉ phụ thuộc userId, supabase client được coi là stable

//   // --- useEffect để fetch chat ban đầu và lắng nghe realtime ---
//   useEffect(() => {
//     if (userId) {
//       fetchChats(); // Gọi lần đầu khi component mount hoặc userId thay đổi

//       // Thiết lập Supabase Realtime Subscription
//       const channel = supabase
//         .channel(`messages-for-${userId}`) // Tạo channel riêng cho user để tối ưu
//         .on(
//           "postgres_changes",
//           {
//              event: "INSERT",
//              schema: "public",
//              table: "messages",
//              // Lọc phía server nếu có thể (ví dụ: dùng RLS hoặc filter nếu Supabase hỗ trợ)
//              // filter: `senderId=eq.${userId}`, // Ví dụ filter (cần kiểm tra cú pháp Supabase)
//              // filter: `receiverId=eq.${userId}`
//           },
//           (payload) => {
//             console.log("Realtime: New message received", payload);
//             const newMessage = payload.new as any; // Cần kiểm tra cấu trúc payload.new

//             // Kiểm tra xem tin nhắn mới có liên quan đến user hiện tại không
//             if (newMessage && (newMessage.senderId === userId || newMessage.receiverId === userId)) {
//               // Thay vì fetch lại toàn bộ, có thể cập nhật state một cách thông minh hơn
//               // Ví dụ: Kiểm tra xem người gửi/nhận mới đã có trong chats chưa, nếu chưa thì fetch thông tin người đó và thêm vào.
//               // Tuy nhiên, để đơn giản, fetch lại toàn bộ vẫn chấp nhận được.
//               console.log("Realtime: Relevant message, refetching chats...");
//               fetchChats();
//             }
//           }
//         )
//         .subscribe((status, err) => {
//            if (status === 'SUBSCRIBED') {
//                 console.log('Realtime: Subscribed successfully!');
//             }
//             if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
//                 console.error('Realtime: Subscription error/closed.', status, err);
//                 // Có thể thử kết nối lại ở đây nếu cần
//             }
//         });

//       // Cleanup subscription khi component unmount hoặc userId thay đổi
//       return () => {
//         console.log("Realtime: Unsubscribing...");
//         supabase.removeChannel(channel);
//       };
//     } else {
//        // Xử lý trường hợp userId không hợp lệ ngay từ đầu
//        setChats([]);
//        setLoadingChats(false);
//        setError("Chưa cung cấp ID người dùng.");
//     }
//   }, [userId, fetchChats]); // Thêm fetchChats vào dependency array

//   // --- Hàm fetch danh sách người dùng mới (dùng API Route) ---
//   const fetchUsers = async () => {
//     if (!showUsers) { // Chỉ fetch nếu danh sách đang đóng
//         setShowUsers(true);
//         setLoadingUsers(true);
//         setError(null); // Xóa lỗi cũ
//         setUsers([]); // Xóa danh sách cũ trước khi fetch
//         try {
//           if (!userId) {
//             throw new Error("ID người dùng không hợp lệ để lọc.");
//           }

//           console.log("Calling API /api/users to get user list...");
//           const response = await fetch('/api/users'); // Gọi API route

//           if (!response.ok) {
//             let errorMsg = `Lỗi HTTP: ${response.status}`;
//             try {
//               const errorData = await response.json();
//               errorMsg = errorData.error || errorMsg;
//             } catch (parseError) { /* ignore */ }
//             throw new Error(`API Error: ${errorMsg}`);
//           }

//           const data = await response.json();

//           if (!data || !Array.isArray(data.users)) {
//             console.error("Invalid data structure from API:", data);
//             throw new Error("Định dạng dữ liệu API trả về không đúng.");
//           }

//           console.log("Received users from API:", data.users.length);

//           // Lọc bỏ user hiện tại và những người đã có trong danh sách chat
//           const chatIds = new Set(chats.map(c => c.id)); // Tạo Set ID từ chat hiện tại để tối ưu việc tìm kiếm
//           const availableUsers: UserInfo[] = data.users
//             .filter((user: any) => user.id !== userId && !chatIds.has(user.id))
//             .map((user: any) => ({ // Map sang định dạng UserInfo
//               id: user.id,
//               fullName: user.fullName,
//               // API của bạn không trả về username, nên đặt là undefined hoặc null
//               username: user.username || null, // Quan trọng: Phải khớp với định nghĩa UserInfo
//               avatarUrl: user.avatarUrl,
//             }));

//           console.log("Filtered available users:", availableUsers.length);
//           setUsers(availableUsers);

//         } catch (error) {
//           const errorMessage = error instanceof Error ? error.message : String(error);
//           console.error("Error fetching users via API:", error);
//           setError(`Không thể tải danh sách người dùng: ${errorMessage}`);
//           setUsers([]); // Đảm bảo reset state khi lỗi
//         } finally {
//           setLoadingUsers(false);
//         }
//     } else {
//         // Nếu danh sách đang mở, thì đóng lại thay vì fetch lại
//         setShowUsers(false);
//     }
//   };

//   // --- Hàm bắt đầu chat hoặc chọn chat đã có ---
//   const handleSelectChat = (receiverId: string, receiverInfo: UserInfo) => {
//     setShowUsers(false); // Luôn đóng danh sách user mới khi chọn chat
//     setError(null);

//     // Kiểm tra xem có phải là bắt đầu chat mới không
//     const isNewChat = !chats.some((chat) => chat.id === receiverId);

//     // Optimistic update: Thêm vào danh sách chat ngay nếu là chat mới
//     if (isNewChat) {
//       // Đảm bảo receiverInfo có đủ các trường cần thiết (có thể thiếu username từ API)
//       setChats((prev) => [
//          {
//             id: receiverInfo.id,
//             fullName: receiverInfo.fullName,
//             username: receiverInfo.username, // Lấy username nếu có
//             avatarUrl: receiverInfo.avatarUrl,
//          },
//          ...prev 
//         ]);
//     }

//     onSelectChat(receiverId, receiverInfo);
//   };

//   return (
//     <div className="w-full md:w-1/3 border-r border-gray-200 p-4 flex flex-col h-full">
//       <button
//         onClick={fetchUsers}
//         disabled={loadingChats || loadingUsers}
//         className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded w-full mb-4 transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
//       >
//         {loadingUsers ? (
//            <>
//               <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
//                 <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                 <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//               </svg>
//               <span>Đang tìm...</span>
//            </>
//         ) : showUsers ? (
//              <span>Đóng danh sách</span>
//         ) : (
//             <span>+ Tạo tin nhắn mới</span>
//         )}

//       </button>

//       {/* Hiển thị lỗi chung */}
//       {error && (
//         <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 text-sm" role="alert">
//           <p>{error}</p>
//         </div>
//       )}

//       {/* Danh sách người dùng mới (hiện khi showUsers=true) */}
//       {showUsers && (
//         <div className="bg-gray-50 p-2 border rounded mb-4 max-h-60 overflow-y-auto shadow-inner">
//           <h3 className="text-sm font-semibold mb-2 text-gray-600 px-1">Chọn người để bắt đầu chat:</h3>
//           {loadingUsers ? (
//             <p className="text-center text-gray-500 p-2 text-sm">Đang tải danh sách người dùng...</p>
//           ) : users.length > 0 ? (
//             users.map((user) => (
//               <button
//                 key={user.id}
//                 onClick={() => handleSelectChat(user.id, user)}
//                 className="block w-full text-left p-2 rounded mb-1 hover:bg-gray-200 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-blue-300"
//               >
//                 <div className="flex items-center">
//                    {/* Avatar Fallback Logic */}
//                     {user.avatarUrl ? (
//                       <img
//                         src={user.avatarUrl}
//                         alt={user.fullName || user.username || user.id}
//                         className="w-8 h-8 rounded-full mr-2 object-cover flex-shrink-0"
//                         onError={(e) => {
//                           // Ẩn ảnh lỗi và hiển thị fallback nếu chưa có
//                           const target = e.target as HTMLImageElement;
//                           target.style.display = 'none';
//                           const fallback = target.nextElementSibling;
//                           if (fallback && fallback.classList.contains('avatar-fallback')) {
//                             fallback.classList.remove('hidden');
//                           }
//                         }}
//                       />
//                     ) : null /* Render fallback bên dưới */}
//                     {/* Fallback Div (hiển thị nếu avatar lỗi hoặc không có) */}
//                     <div className={`w-8 h-8 bg-gray-300 rounded-full mr-2 flex items-center justify-center flex-shrink-0 avatar-fallback ${user.avatarUrl ? 'hidden' : ''}`}>
//                        <span className="text-sm font-medium text-gray-600">
//                           {(user.fullName || user.username || "?")?.charAt(0)?.toUpperCase()}
//                        </span>
//                     </div>
//                   <div className="truncate"> {/* Ngăn text quá dài */}
//                     <div className="font-semibold text-sm truncate">{user.fullName || "Người dùng ẩn danh"}</div>
//                     {user.username && <div className="text-xs text-gray-500 truncate">@{user.username}</div>}
//                   </div>
//                 </div>
//               </button>
//             ))
//           ) : (
//             <p className="text-center text-gray-500 p-2 text-sm">Không tìm thấy người dùng mới nào.</p>
//           )}
//         </div>
//       )}

//       {/* Danh sách các đoạn chat đã có */}
//       <div className="flex-grow overflow-y-auto"> {/* Cho phép scroll nếu danh sách dài */}
//         <h2 className="text-lg font-bold mb-2 sticky top-0 bg-white py-1">Đoạn chat</h2>
//         {loadingChats ? (
//           <p className="text-center text-gray-500 mt-4">Đang tải danh sách chat...</p>
//         ) : chats.length > 0 ? (
//           chats.map((chat) => (
//             <button
//               key={chat.id}
//               onClick={() => handleSelectChat(chat.id, chat)}
//                className="block w-full text-left p-2 rounded mb-1 hover:bg-gray-100 transition-colors duration-150 focus:outline-none focus:ring-1 focus:ring-blue-300"
//             >
//               <div className="flex items-center">
//                  {/* Avatar Fallback Logic */}
//                  {chat.avatarUrl ? (
//                       <img
//                         src={chat.avatarUrl}
//                         alt={chat.fullName || chat.username || chat.id}
//                         className="w-9 h-9 rounded-full mr-2.5 object-cover flex-shrink-0"
//                          onError={(e) => {
//                           const target = e.target as HTMLImageElement;
//                           target.style.display = 'none';
//                           const fallback = target.nextElementSibling;
//                           if (fallback && fallback.classList.contains('avatar-fallback')) {
//                             fallback.classList.remove('hidden');
//                           }
//                         }}
//                       />
//                     ) : null}
//                     {/* Fallback Div */}
//                     <div className={`w-9 h-9 bg-gray-300 rounded-full mr-2.5 flex items-center justify-center flex-shrink-0 avatar-fallback ${chat.avatarUrl ? 'hidden' : ''}`}>
//                        <span className="text-sm font-medium text-gray-600">
//                            {(chat.fullName || chat.username || "?")?.charAt(0)?.toUpperCase()}
//                        </span>
//                     </div>
//                  <div className="truncate">
//                   <div className="font-semibold text-sm truncate">{chat.fullName || "Người dùng ẩn danh"}</div>
//                   {chat.username && <div className="text-xs text-gray-500 truncate">@{chat.username}</div>}
//                 </div>
//               </div>
//             </button>
//           ))
//         ) : (
//           // Chỉ hiển thị khi không loading và không có lỗi
//           !error && <p className="text-center text-gray-500 mt-4 text-sm">Chưa có đoạn chat nào. Hãy tạo tin nhắn mới!</p>
//         )}
//       </div>
//     </div>
//   );
// }