"use client"
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useParams } from 'next/navigation'
import { useDispatch, useSelector } from 'react-redux'
import { RootState } from '@/src/store'
import ChatSidebar from '@/src/components/chat/sidebar/ChatSidebar'
import { AVATAR_COLORS, Message } from '@/src/components/chat/types'
import { useGetAllGroupsQuery } from '@/src/services/group'
import { addGroup, GMessage } from '@/src/store/slices/groupSlice'
import { toast } from 'sonner'
import GroupChatHeader from '@/src/components/GroupChatPage/groupChatHeader'
import GroupMessageList from '@/src/components/GroupChatPage/groupMessageList'
import GroupChatInput from '@/src/components/GroupChatPage/groupChatInput'
import {  useSocket } from '@/src/context/socketProvider'
export interface TypingInterface{
  username:string,
  profile_picture:string;
  user_id:number
}
interface GroupMessage extends Message {
  sender_username?: string
  sender_picture?: string
}

export default function GroupChatPage() {
  const { id } = useParams()
  const conversationId = Number(id)
  const dispatch = useDispatch()
  const { data:groupData } = useGetAllGroupsQuery({
    refetchOnMountOrArgChange: false,
    refetchOnFocus: false,            
    refetchOnReconnect: false,
    });
    const groupsInitialized = useRef(false)
    useEffect(() => {
        if (groupData?.groups && !groupsInitialized.current) {
          groupsInitialized.current = true
          dispatch(addGroup(groupData.groups))
        }
      }, [groupData?.groups])

  // ── 1. Get all data deom redux ─────────
  const contacts = useSelector((state: RootState) => state.chatSlice)
  const groups   = useSelector((state: RootState) => state.groupSlice)
  const currentUser = useSelector((state: RootState) => state.userSlice.user)

  // Is conversation ka group dhundo Redux state mein
  const group = groups.find(g => g.conversation_id === conversationId) ?? null

  // ── 2. Socket ─────────────────────────────────────────────
  const { socket, isConnected } = useSocket()
  // ── 3. Local UI state ──────────────────────────────────────
  const [messages, setMessages]     = useState<GMessage[] | []>([])
  const [input, setInput]           = useState('')
  const [isJoining, setIsJoining]   = useState(false)
  const [showSidebar, setShowSidebar] = useState(false)
  const [showMembers, setShowMembers] = useState(false)
  const [typing, setTyping] = useState<TypingInterface[]>([])
  const [offset,setOffset]= useState(0)
  const bottomRef = useRef<HTMLDivElement | null>(null)
  const inputRef  = useRef<HTMLInputElement | null>(null)

  // ── 4. Join group conversation ─────────────────────────────
  useEffect(() => {
    if (!socket || !currentUser || !conversationId) return
    setIsJoining(true)
    setMessages([])
    setOffset(0)
    socket.emit(
      'join-group-conversation',
      { conversation_id: conversationId, user_id: currentUser.u_id,offset },
      (res: { success: boolean; messages?: GroupMessage[] }) => {
        if (res?.success) {
          setMessages((prev)=>[...prev,...messages])
          setOffset(prev=>prev+40)
          setIsJoining(false)
        }
      }
    )

    return () => {
      if (conversationId) {
        socket.emit('leave-group-conversation', {
          conversationId,
          userId: currentUser.u_id,
        })
      }
    }
  }, [conversationId, socket, currentUser?.u_id])
  


  //receiver-messages
  useEffect(()=>{
   if(!socket) return 
   const receiveMessage = (res:GMessage) =>{
     setMessages(prev=>[...prev,res])
   }
   socket.on("receive-group-message",receiveMessage)
   return ()=> {
    socket.off("receive-group-message",receiveMessage)
   }
  },[socket])


  // ── 6. Auto scroll ────────────────────────────────────────
  useEffect(() => {
    const lastMsg = messages[messages.length - 1]
    if (!lastMsg) return
    const isMine = lastMsg?.u_id === currentUser?.u_id
    if (isMine) {
      bottomRef.current?.scrollIntoView()
    } else {
      const container = bottomRef.current?.parentElement?.parentElement
      if (!container) return
      const near = container.scrollHeight - container.scrollTop - container.clientHeight < 100
      if (near) bottomRef.current?.scrollIntoView()
    }
  }, [messages])
  // ── 7. Typing ─────────────────────────────────────────────
  const timeoutRef   = useRef<NodeJS.Timeout | null>(null)
  const isTypingRef  = useRef(false)

  useEffect(() => {
    if (!socket) return
    if (!input.trim()) {
      if (timeoutRef.current) { clearTimeout(timeoutRef.current); timeoutRef.current = null }
      if (isTypingRef.current) {
        socket.emit('user-stop-typing', { conversation_id: conversationId,username:currentUser?.username, user_id: currentUser?.u_id })
        isTypingRef.current = false
        setTyping([])
      }
      return
    }
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    if (!isTypingRef.current) {
      socket.emit('user-start-typing', {
        conversation_id: conversationId,
        user_id: currentUser?.u_id,
        username: currentUser?.username,
        profile_picture:currentUser?.profile_picture
      })
      isTypingRef.current = true
    }
    timeoutRef.current = setTimeout(() => {
      socket.emit('user-stop-typing', {
        conversation_id: conversationId,
        user_id: currentUser?.u_id,
      })
      isTypingRef.current = false
    }, 6000)
    return () => { if (timeoutRef.current) { clearTimeout(timeoutRef.current); timeoutRef.current = null } }
  }, [input, socket, currentUser])

  // ── 8. Typing response ────────────────────────────────────
  useEffect(() => {
    if (!socket) return
    const handleStart = (res: { success: boolean,username:string,profile_picture:string,user_id:number }) => { 
      if(res.user_id === currentUser?.u_id)return
      if (res.success){
      setTyping((prev)=>{
      const exists = prev.some((u) => u.user_id === res.user_id)
      if (exists) return prev
      return [
        ...prev,
        {
      username: res.username,
      profile_picture: res.profile_picture,
      user_id: res.user_id
      }
      ]
      })
    }
    }
    const handleStop  = (res: { success: boolean,username:string,profile_picture:string,user_id:number }) => {
       if (res.success){
        setTyping((prev)=>prev.filter((user)=>user.user_id !== res.user_id))
       }
    }
    socket.on('start-typing', handleStart)
    socket.on('stop-typing', handleStop)
    return () => { socket.off('start-typing', handleStart); socket.off('stop-typing', handleStop) }
  }, [socket])

  // ── 9. Send message ───────────────────────────────────────
  const sendMessage = () => {
    if (!input.trim() || !conversationId || !socket) return
    socket.emit("send-group-message",{ 
      sender_id:currentUser?.u_id,
      conversation_id:conversationId,
      content:input
    },(res:GMessage)=>{
      if(currentUser?.u_id === res.u_id){
         setMessages((prev)=>[...prev,res])
      }

    })
    setInput("")
  }

   // if error
  useEffect(()=>{
   if(!socket) return 
   const handleError = (res:{success:boolean,message:string}) =>{
    console.log(res)
     if(!res.success){
      toast.error(res.message)
     }
   }
   socket.on("group-error",handleError)
   return ()=>{
     socket.off("group-error",handleError)
   }
  },[socket])

  //load-more-messages 
  const loadMoreMessages= () =>{
    if(!socket) return
    socket.emit("load-more-messages",{conversation_id:conversationId,offset},(res:GMessage[])=>{
       setOffset(prev=>prev+40)
       setMessages((prev)=>[...res,...prev])
    })
  }
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) sendMessage()
  }
  const memberCount = group?.members?.length ?? 0
  const showSidebarFn = useCallback(()=>{
      setShowSidebar(false)
  },[])
  return (
    <div className="flex h-screen overflow-hidden" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>

      {/* ── Sidebar ── */}
      <div className={`shrink-0 flex flex-col md:relative md:flex md:w-[280px] ${showSidebar ? 'fixed inset-0 z-40 w-full flex' : 'hidden md:flex'}`}>
        <ChatSidebar
          activeType='group'
          contacts={contacts}
          groups={groups}           
          activeId={conversationId}
          isLoading={false}       
          isConnected={isConnected}
          currentUser={currentUser}
          onContactSelect={showSidebarFn}
        />
      </div>

      {/* ── Group chat panel ── */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-white">

        {/* Header */}
        <GroupChatHeader
         group={group}
         conversationId={conversationId}
         typing={typing}
         isJoining={isJoining}
         memberCount={memberCount}
         showMembers={showMembers}
         setShowMembers={setShowMembers}
         onMenuClick={() => setShowSidebar(true)}
         />
        {/* Body */}
        <div className="flex-1 flex overflow-hidden">

          {/* Messages */}
          <GroupMessageList
          messages={messages}
          currentUserId={currentUser?.u_id}
          typing={typing}
          bottomRef={bottomRef}
          />
          {/* Members panel */}
          {showMembers && (
            <div className="w-64 shrink-0 flex flex-col border-l border-gray-100 bg-white overflow-y-auto">
              <div className="px-4 py-3 border-b border-gray-100">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Members · {memberCount}
                </p>
              </div>
              <div className="flex-1 overflow-y-auto px-3 py-2 flex flex-col gap-1">
                {(group?.members ?? []).map((m, i) => {
                  const memberColor = AVATAR_COLORS[(m.u_id ?? i) % AVATAR_COLORS.length]
                  return (
                    <div key={m.u_id ?? i}
                      className="flex items-center gap-2.5 px-2 py-2 rounded-xl hover:bg-gray-50 transition-colors">
                      <div className="relative shrink-0">
                        {m.pofilepicture ? (
                          <img src={m.pofilepicture} alt={m.username} referrerPolicy="no-referrer"
                            className="w-8 h-8 rounded-full object-cover" />
                        ) : (
                          <div className={`w-8 h-8 rounded-full ${memberColor} flex items-center justify-center text-white font-semibold text-xs`}>
                            {m.username?.[0]?.toUpperCase()}
                          </div>
                        )}
                        {/* {m.status === 'online' && (
                          <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-white" />
                        )} */}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-medium text-gray-800 truncate">{m.username}</p>
                        {/* {m.role && (
                          <span className="text-[10px] font-semibold"
                            style={{ color: m.role === 'admin' ? '#f59e0b' : '#94a3b8' }}>
                            {m.role === 'admin' ? '★ Admin' : 'Member'}
                          </span>
                        )} */}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {/* Input bar */}
      <GroupChatInput
      input={input}
      setInput={setInput}
      sendMessage={sendMessage}
      isJoining={isJoining}
      groupName={group?.group_name}
       />
       </main>

      {showSidebar && (
        <div className="fixed inset-0 z-30 bg-black/50 md:hidden" onClick={() => setShowSidebar(false)} />
      )}
    </div>
  )
}