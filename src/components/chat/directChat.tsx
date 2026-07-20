"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import {
  useGetAllUsersQuery,
  useUploadMediaMutation,
} from "@/src/services/user";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/src/store";
import ChatSidebar from "@/src/components/chat/sidebar/ChatSidebar";
import ChatHeader from "@/src/components/chat/ChatHeader";
import MessageList from "@/src/components/chat/messages/MessageList";
import ChatInput from "@/src/components/chat/messages/ChatInput";
import { LocalMedia, Message } from "@/src/components/chat/types";
import { addContact, clearUnreadCount, lastMessageUpdate, statusUpdate } from "@/src/store/slices/chatSlice";
import { JoinConversationTypes, LastMessageType, LoadMoreMessagesType, onSeenType, StatusUpdateType } from "@/src/types/chats";
import { toast } from "sonner";
import { SocketProvider, useSocket } from "@/src/context/socketProvider";
export default function ChatPage() {
  const { userId } = useParams();
  const id = Number(userId);
  const dispatch = useDispatch()
  // ── Data ──
  const { data, isLoading } = useGetAllUsersQuery({
  refetchOnMountOrArgChange: false,
  refetchOnFocus: false,            
  refetchOnReconnect: false,
  });
  const contacts = useSelector((state:RootState)=>state.chatSlice)
  const hasInitialized = useRef(false)

   useEffect(() => {
  if (data?.users && !hasInitialized.current) {
    hasInitialized.current = true
    dispatch(addContact(data?.users))
  }
}, [data?.users])
  const [typing, setTyping] = useState(false);
  const contactIndex =
    contacts?.findIndex((c: { u_id: number }) => c?.u_id === id) ?? -1;
  const contact = contacts?.[contactIndex] ?? contacts?.[0];
  const colorIndex = contactIndex >= 0 ? contactIndex : 0;

  const [mediaFiles, setMediaFiles] = useState<LocalMedia[]>([]);
  const [uploadUrls, setUploadUrls] = useState<
    {
      secure_url: string;
      public: string;
    }[]
  >([]);

  // ── Auth + socket ──
  const currentUser = useSelector((state: RootState) => state.userSlice.user);
  const { socket, isConnected } = useSocket()

  // ── Mobile sidebar ──
  const [showSidebar, setShowSidebar] = useState(false);

  // ── State ──
  const [isJoining, setIsJoining] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [uploadMediaApi] = useUploadMediaMutation();
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const converstionIdRef = useRef<number | null>(null);
  const isInitialLoadRef = useRef(false);
  const [hasMore, setHasMore] = useState(true);
  const offSetRef = useRef(0);
  const isLoadingMoreRef = useRef(false);
  console.log(isConnected,socket,"socket")
  // ── Join conversation ──
  useEffect(() => {
    if (!socket || !currentUser) return;
    setIsJoining(true);
    let ignored = false;
    converstionIdRef.current = null;
    setMessages([]);
    isInitialLoadRef.current = false;
    socket.emit(
      "join-conversation",
      { u_id: currentUser.u_id, other_u_id: id, offset: 0 },
      (res: JoinConversationTypes) => {
        if (ignored) return;
        offSetRef.current = 0;
        setHasMore((res?.messages?.length ?? 0) >= 40);
        converstionIdRef.current = res?.conversation_id;
        setIsJoining(false);
        setMessages(res?.messages || []);
        isInitialLoadRef.current = true;
        dispatch(clearUnreadCount(id))
        socket?.emit("message-read", {
          conversation_id: res.conversation_id,
          reader_id: currentUser?.u_id,
          sender_id: id,
        });
      },
    );

    return () => {
      ignored = true;
      if (converstionIdRef.current) {
        socket?.emit("leave-conversation", {
          user_id: currentUser?.u_id,
          conversation_id: converstionIdRef.current,
        });
      }
    };
  }, [id, socket, currentUser?.u_id]); // ← sirf yeh teen, isConnected nahi

  // ── Load more ──
  const onLoadMore = useCallback(() => {
    if (
      !socket ||
      !converstionIdRef.current ||
      !hasMore ||
      isLoadingMoreRef.current
    )
      return;
    isLoadingMoreRef.current = true;
    offSetRef.current += 40;
    socket.emit(
      "load-more-message",
      { conversation_id: converstionIdRef.current, offeset: offSetRef.current },
      (res: LoadMoreMessagesType) => {
        setMessages((prev) => [...res.messages, ...prev]);
        setHasMore(res.hasMore);
        isLoadingMoreRef.current = false;
      },
    );
  }, [socket, hasMore]);

  // ── On seen ──
  useEffect(() => {
    if (!socket) return;
    const onSeen = (data:onSeenType) => {
      if (converstionIdRef.current !== data.conversation_id) return;
      setMessages((prev) => prev.map((m) => ({ ...m, status: "seen" })));
    };
    socket.on("message-seen", onSeen);
    return () => {
      socket.off("message-seen", onSeen);
    };
  }, [socket]);
  


  //update last  message 
  useEffect(()=>{
   if(!socket) return 
   const updateLastMessage = (data:LastMessageType) => {
    dispatch(lastMessageUpdate(data))
   }
   socket.on('update-last-message',updateLastMessage)
   return () => {
    socket.off('update-last-message',updateLastMessage)
   }
  },[socket])
  // ── Incoming messages ──
  useEffect(() => {
    if (!socket) return;
    const onMessage = (msg: Message) => {
      const belongsHere =
        converstionIdRef.current !== null
          ? msg.convo_id === converstionIdRef.current
          : msg.sender_id === id;
      if (!belongsHere) return;
      if (converstionIdRef.current === null && msg.convo_id) {
        converstionIdRef.current = msg.convo_id;
      }
      setMessages((prev) => [...prev, msg]);
    };
    socket.on("receive-message", onMessage);
    return () => {
      socket.off("receive-message", onMessage);
    };
  }, [socket]);

  // ── Contact status ──
  useEffect(() => {
    if (!socket) return;
    const onStatusUpdate = (data: StatusUpdateType) => {
      dispatch(statusUpdate(data))
    };
    socket.on("send-status", onStatusUpdate);
    return () => {
    socket.off("send-status", onStatusUpdate);
    };
  }, [socket]);

  // ── Send message ──
  const sendMessage = useCallback(async () => {
    if ((!input.trim() && !mediaFiles?.length) || !converstionIdRef.current)
      return;
    const text = input.trim();
    setInput("");
    if (mediaFiles.length > 0) {
      const formData = new FormData();
      mediaFiles.forEach((m) => formData.append("media", m.file));
      try {
        const res = await uploadMediaApi(formData).unwrap();
        setMediaFiles([]);
        setUploadUrls((res as any).data);
      } catch (error) {
        console.log("err", error);
      }
    }
    socket?.emit(
      "send-message",
      {
        conversationid: converstionIdRef.current,
        senderid: currentUser?.u_id,
        to_user_id:id,
        message: text,
        media: uploadUrls,
      },
      (response: Message) => {
         console.log("response..",response)
        setMessages((prev) => [...prev, response]);
      },
    );
  },[input]);

  // ── Typing ──
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  useEffect(() => {
    if (!input.trim()) {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      socket?.emit("stop-typing", {
        user_id: currentUser?.u_id,
        conversation_id: converstionIdRef.current,
      });
      setTyping(false);
      return;
    }
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    socket?.emit("typing", {
      user_id: currentUser?.u_id,
      conversation_id: converstionIdRef.current,
    });
    timeoutRef.current = setTimeout(() => {
      socket?.emit("stop-typing", {
        user_id: currentUser?.u_id,
        conversation_id: converstionIdRef.current,
      });
      setTyping(false);
    }, 2000);
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [input, socket, currentUser]);

  // ── Typing response ──
  useEffect(() => {
    if (!socket) return;
    const handleUserTyping = () =>{ setTyping(true)};
    const handleUserStopTyping = () =>{ setTyping(false)};
    socket.on("user-typing", handleUserTyping);
    socket.on("user-stop-typing", handleUserStopTyping);
    return () => {
      socket.off("user-typing", handleUserTyping);
      socket.off("user-stop-typing", handleUserStopTyping);
    };
  }, [socket]);

  // pass this to MessageList
  const onLoadMoreComplete = useCallback(() => {
     isLoadingMoreRef.current = false;
   }, []);


  //--errror ---
  useEffect(()=>{
    if(!socket) return
    const onError = (data:{success:false,message:string}) =>{
      toast.error(data.message)
    }
    socket.on("on-error",onError)
    return ()=>{
      socket.off("",onError)
    }
  },[socket])


  // make the sidebarfalse
  const sidebarChange = useCallback(() =>{
 setShowSidebar(false)
  },[showSidebar])
  return (
    <div
      className="flex h-screen overflow-hidden"
      style={{ fontFamily: "Inter, system-ui, sans-serif" }}
    >
      <div
        className={`shrink-0 flex flex-col md:relative md:flex md:w-[280px] ${showSidebar ? "fixed inset-0 z-40 w-full flex" : "hidden md:flex"}`}
      >
        <ChatSidebar
          activeType='dm'
          contacts={contacts}
          activeId={id}
          isLoading={isLoading}
          isConnected={isConnected}
          currentUser={currentUser}
          onContactSelect={sidebarChange}
        />
      </div>
      <main className="flex-1 flex flex-col min-w-0 bg-white overflow-hidden">
        <ChatHeader
          typing={typing}
          contact={contact ?? null}
          colorIndex={colorIndex}
          isJoining={isJoining}
          onMenuClick={() => setShowSidebar(true)}
        />
        <MessageList
          typing={typing}
          messages={messages}
          contact={contact ?? null}
          colorIndex={colorIndex}
          currentUserId={currentUser?.u_id}
          isJoining={isJoining}
          isLoading={isLoading}
          bottomRef={bottomRef}
          loadMore={hasMore}
          onLoadMore={onLoadMore}
          onLoadMoreComplete={onLoadMoreComplete}
        />
        <ChatInput
          input={input}
          contact={contact ?? null}
          isJoining={isJoining}
          inputRef={inputRef}
          onChange={setInput}
          onSend={sendMessage}
          mediaFiles={mediaFiles}
          setMediaFiles={setMediaFiles}
        />
      </main>
      {showSidebar && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={() => setShowSidebar(false)}
        />
      )}
    </div>
  );
}
