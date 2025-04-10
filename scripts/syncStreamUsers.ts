// scripts/syncStreamUsers.ts
import { PrismaClient } from '@prisma/client';
import { StreamChat } from 'stream-chat';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const prisma = new PrismaClient();
const apiKey = process.env.NEXT_PUBLIC_STREAM_API_KEY;
const apiSecret = process.env.STREAM_SECRET;

async function syncUsersToStream() {
  console.log("🚀 Starting Stream user synchronization...");

  if (!apiKey || !apiSecret) {
    console.error("❌ Error: Stream API Key or Secret is missing in environment variables.");
    console.error("Ensure NEXT_PUBLIC_STREAM_API_KEY and STREAM_SECRET are set.");
    process.exit(1);
  }

  const serverClient = StreamChat.getInstance(apiKey, apiSecret);
  console.log("🔧 Stream client initialized.");

  let allUsers: { id: string, fullName: string | null, avatarUrl: string | null, email: string | null }[] = []; 
  try {
    console.log("⏳ Fetching all users from database via Prisma...");
    allUsers = await prisma.user.findMany({
      select: {
        id: true,
        fullName: true,
        avatarUrl: true,
        email: true,
      },
    });
    console.log(`✅ Found ${allUsers.length} users in the database.`);

    if (allUsers.length === 0) {
      console.log("ℹ️ No users found to sync. Exiting.");
      return;
    }

    const usersToUpsert = allUsers.map((user) => ({
      id: user.id, //
      name: user.fullName || undefined, 
      image: user.avatarUrl || undefined,
      email: user.email || undefined,
    }));

    console.log(`⏳ Upserting ${usersToUpsert.length} users to Stream...`);
    const upsertResponse = await serverClient.upsertUsers(usersToUpsert);
    console.log("ℹ️ Stream upsert response received.");
    console.log("✅ Stream user upsertion completed successfully!");


    if (allUsers.length > 0) { 
        const targetChannelId = "46b3fc3c-7d7a-4a64-aaaa-ac58a1395e3f"; //ID nhóm chung trên Stream
        const targetChannelType = 'messaging'; //Loại nhóm
        const actingUserId = 'nguyen75'; //User admin

         console.log(`\nℹ️ Ensuring acting user '${actingUserId}' exists on Stream...`);
         try {
             await serverClient.upsertUser({ id: actingUserId /*, name: 'Admin Nguyen75', ... */ });
             console.log(`✅ Acting user '${actingUserId}' upserted/verified.`);
         } catch(upsertError) {
             console.warn(`⚠️ Could not upsert acting user '${actingUserId}'. Proceeding anyway, but adding members might fail if user doesn't exist.`, upsertError);
         }


        console.log(`\n⏳ Adding ${allUsers.length} users to channel '${targetChannelId}' (type: ${targetChannelType}) as user '${actingUserId}'...`);

        const userIdsToAdd = allUsers.map(user => user.id);

        // Lấy tham chiếu đến kênh mục tiêu
        const channel = serverClient.channel(targetChannelType, targetChannelId);

        try {
          const addMembersResponse = await channel.addMembers(userIdsToAdd, {
            user_id: actingUserId //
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
    process.exit(1); 
  } finally {
    console.log("⏳ Disconnecting Prisma client...");
    await prisma.$disconnect();
    console.log("🚪 Prisma client disconnected.");
  }
}

syncUsersToStream()
  .catch((e) => {
    console.error("🆘 Unhandled error in sync script:", e);
    prisma.$disconnect().finally(() => process.exit(1));
  });