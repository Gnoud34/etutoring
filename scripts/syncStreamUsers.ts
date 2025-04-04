// scripts/syncStreamUsers.ts
import { PrismaClient } from '@prisma/client';
import { StreamChat } from 'stream-chat';
import dotenv from 'dotenv';
import path from 'path';

// Load biến môi trường từ file .env.local (hoặc file .env tương ứng)
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

// --- Khởi tạo Clients ---
const prisma = new PrismaClient();
const apiKey = process.env.NEXT_PUBLIC_STREAM_API_KEY;
const apiSecret = process.env.STREAM_SECRET;

// --- Hàm chính để thực thi đồng bộ ---
async function syncUsersToStream() {
  console.log("🚀 Starting Stream user synchronization...");

  // Kiểm tra biến môi trường Stream
  if (!apiKey || !apiSecret) {
    console.error("❌ Error: Stream API Key or Secret is missing in environment variables.");
    console.error("Ensure NEXT_PUBLIC_STREAM_API_KEY and STREAM_SECRET are set.");
    process.exit(1); // Thoát với mã lỗi
  }

  // Khởi tạo Stream Server Client
  const serverClient = StreamChat.getInstance(apiKey, apiSecret);
  console.log("🔧 Stream client initialized.");

  let allUsers: { id: string, fullName: string | null, avatarUrl: string | null, email: string | null }[] = []; // Định nghĩa rõ kiểu

  try {
    // 1. Lấy tất cả user từ Database bằng Prisma
    console.log("⏳ Fetching all users from database via Prisma...");
    allUsers = await prisma.user.findMany({
      select: {
        id: true,
        fullName: true,
        avatarUrl: true,
        email: true, // Giữ lại nếu đã định nghĩa custom field 'email' trên Stream
      },
    });
    console.log(`✅ Found ${allUsers.length} users in the database.`);

    if (allUsers.length === 0) {
      console.log("ℹ️ No users found to sync. Exiting.");
      return; // Không có gì để làm
    }

    // 2. Chuẩn bị dữ liệu cho Stream (Upsert nhiều user cùng lúc)
    const usersToUpsert = allUsers.map((user) => ({
      id: user.id, // ID phải khớp chính xác ID trong DB của bạn
      name: user.fullName || undefined, // Cung cấp tên (hoặc undefined nếu null)
      image: user.avatarUrl || undefined, // Cung cấp URL avatar (hoặc undefined)
      email: user.email || undefined, // Giữ lại nếu đã định nghĩa custom field 'email' trên Stream
      // Không gửi 'role'
    }));

    // 3. Gọi API `upsertUsers` của Stream
    console.log(`⏳ Upserting ${usersToUpsert.length} users to Stream...`);
    const upsertResponse = await serverClient.upsertUsers(usersToUpsert);
    console.log("ℹ️ Stream upsert response received.");
    // console.log("Upsert Response:", upsertResponse);
    console.log("✅ Stream user upsertion completed successfully!");


    // --- THÊM USER VÀO KÊNH NHÓM ---
    if (allUsers.length > 0) { // Chỉ thực hiện nếu có user để thêm
        const targetChannelId = "2d8990f1-f836-4099-b1f9-2b3009964810";
        // !!! KIỂM TRA LẠI CHANNEL TYPE !!!
        const targetChannelType = 'messaging'; // Bạn đang dùng 'messaging', cân nhắc đổi sang 'team'/'community' nếu là nhóm chat chung
        const actingUserId = 'nguyen75'; // <<< SỬ DỤNG ID ADMIN CỦA BẠN

        // Đảm bảo user 'nguyen75' tồn tại trên Stream
         console.log(`\nℹ️ Ensuring acting user '${actingUserId}' exists on Stream...`);
         try {
             await serverClient.upsertUser({ id: actingUserId /*, name: 'Admin Nguyen75', ... */ });
             console.log(`✅ Acting user '${actingUserId}' upserted/verified.`);
         } catch(upsertError) {
             console.warn(`⚠️ Could not upsert acting user '${actingUserId}'. Proceeding anyway, but adding members might fail if user doesn't exist.`, upsertError);
         }


        console.log(`\n⏳ Adding ${allUsers.length} users to channel '${targetChannelId}' (type: ${targetChannelType}) as user '${actingUserId}'...`);

        // Lấy danh sách ID người dùng
        const userIdsToAdd = allUsers.map(user => user.id);

        // Lấy tham chiếu đến kênh mục tiêu
        const channel = serverClient.channel(targetChannelType, targetChannelId);

        try {
          // Thêm thành viên, chỉ định người thực hiện là actingUserId
          const addMembersResponse = await channel.addMembers(userIdsToAdd, {
            user_id: actingUserId // <<< Cung cấp ID người thực hiện
          });
          console.log(`✅ Successfully added users to channel ${targetChannelId} (action by ${actingUserId}).`);
          // console.log("Add members response:", addMembersResponse);
        } catch (channelError: any) {
          console.error(`❌ Error adding members to channel ${targetChannelId}:`);
          if (channelError?.response?.data) {
               console.error("Stream API Error Details:", channelError.response.data);
          } else if (channelError instanceof Error) {
               console.error(channelError.message);
          } else {
               console.error(channelError);
          }
          console.warn("⚠️ Proceeding despite channel member addition error.");
        }
    } else {
         console.log("ℹ️ No users found, skipping adding members to channel.");
    }
    // --- KẾT THÚC THÊM USER VÀO KÊNH NHÓM ---

    console.log("\n✅ Stream synchronization process finished.");

  } catch (error: any) {
    console.error("❌ Error during Stream user synchronization (Upsert phase):");
    if (error?.response?.data) {
         console.error("Stream API Error Details:", error.response.data);
    } else if (error instanceof Error) {
         console.error(error.message);
         console.error(error.stack);
    } else {
         console.error(error);
    }
    process.exit(1); // Thoát nếu lỗi ở pha upsert
  } finally {
    // Đảm bảo ngắt kết nối Prisma client
    console.log("⏳ Disconnecting Prisma client...");
    await prisma.$disconnect();
    console.log("🚪 Prisma client disconnected.");
  }
}

// --- Chạy hàm chính ---
syncUsersToStream()
  .catch((e) => {
    // Bắt lỗi chưa xử lý trong hàm main
    console.error("🆘 Unhandled error in sync script:", e);
    prisma.$disconnect().finally(() => process.exit(1)); // Đảm bảo disconnect và thoát
  });