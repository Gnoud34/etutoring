"use client";

import React, {
  useState,
  useEffect,
  useContext,
  createContext,
  type ReactNode,
} from "react";
import { StreamChat } from "stream-chat";
import { Chat } from "stream-chat-react";
import "stream-chat-react/dist/css/v2/index.css";

interface AppUser {
  id: string;
  username?: string | null;
  fullName: string | null;
  email: string;
  role: string;
  avatarUrl?: string | null;
}

interface ChatContextProps {
  chatClient: StreamChat | null;
  currentUser: AppUser | null;
  isConnecting: boolean;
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

  // biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
  useEffect(() => {
    if (!apiKey) {
      console.error(
        "Stream API Key is not configured in environment variables!"
      );
      setIsConnecting(false);
      return;
    }

    const client = StreamChat.getInstance(apiKey);
    let isMounted = true;
    let connectionAttempted = false;

    const initializeChat = async () => {
      if (connectionAttempted) return;
      connectionAttempted = true;
      if (!isMounted) return;
      setIsConnecting(true);
      setCurrentUser(null);
      setChatClient(null);
      try {
        const meResponse = await fetch("/api/auth/me");

        if (meResponse.status === 401) {
          console.log(
            "ChatProvider: User not authenticated (401 from /api/me)."
          );
          if (isMounted) setIsConnecting(false);
          return;
        }

        if (!meResponse.ok) {
          const errorData = await meResponse
            .json()
            .catch(() => ({ message: "Unknown error fetching user." }));
          console.error(
            `ChatProvider: Error fetching user from /api/me (${meResponse.status})`,
            errorData.message
          );
          throw new Error(
            errorData.message || `Failed to fetch user (${meResponse.status})`
          );
        }

        const loggedInUser: AppUser = await meResponse.json();

        if (!loggedInUser || !loggedInUser.id) {
          console.log(
            "ChatProvider: No valid user data received from /api/me."
          );
          if (isMounted) setIsConnecting(false);
          return;
        }

        if (!isMounted) return;
        setCurrentUser(loggedInUser);
        console.log(`ChatProvider: Step 1 Success - User: ${loggedInUser.id}`);

        console.log(
          "ChatProvider: Step 2 - Fetching Stream token for user:",
          loggedInUser.id
        );
        const tokenResponse = await fetch("/api/chat/getstream-token");
        const tokenData = await tokenResponse.json();

        if (!tokenResponse.ok || !tokenData.token) {
          console.error(
            "ChatProvider: Failed to fetch Stream token:",
            tokenData.message || `Status ${tokenResponse.status}`
          );
          throw new Error(tokenData.message || "Could not get chat token.");
        }

        const streamToken = tokenData.token;
        console.log("ChatProvider: Step 2 Success - Stream token received.");

        console.log("ChatProvider: Step 3 - Connecting to Stream Chat...");
        if (!isMounted) return;
        await client.connectUser({ id: loggedInUser.id }, streamToken);

        if (isMounted) {
          console.log("ChatProvider: Step 3 Success - Stream user connected!");
          setChatClient(client);
        } else {
          console.log(
            "ChatProvider: Component unmounted during connection, disconnecting..."
          );
          client
            .disconnectUser()
            .catch((err) =>
              console.error("Error disconnecting on unmount:", err)
            );
        }
      } catch (error) {
        console.error(
          "ChatProvider: Error initializing chat connection:",
          error
        );
        if (isMounted) {
          setCurrentUser(null);
          setChatClient(null);
        }
      } finally {
        if (isMounted) {
          setIsConnecting(false);
        }
      }
    };

    initializeChat();

    return () => {
      isMounted = false; 
      if (chatClient) {
        console.log("ChatProvider: Disconnecting Stream user on cleanup...");
        chatClient
          .disconnectUser()
          .catch((err) =>
            console.error("Error disconnecting on cleanup:", err)
          );
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiKey]); 

  return (
    <ChatContext.Provider value={{ chatClient, currentUser, isConnecting }}>
      {chatClient ? (
        <Chat client={chatClient} theme="str-chat__theme-light">
          {children}
        </Chat>
      ) : (
        children
      )}
    </ChatContext.Provider>
  );
};

export const useChatContext = () => useContext(ChatContext);
