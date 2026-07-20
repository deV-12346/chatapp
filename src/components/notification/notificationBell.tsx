"use client";

import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/src/store";
import { useRouter } from "next/navigation";
import { clearNotifications } from "@/src/store/slices/notification.slice";
import { toast } from "sonner";
import { useSocket } from "@/src/context/socketProvider";

export default function NotificationBell() {
  const router = useRouter();
  const dispatch = useDispatch();
  const {socket} = useSocket()
  const [open, setOpen] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const currUser = useSelector((state:RootState)=>state.userSlice.user)
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { notifications, unreadCount, allMessage } = useSelector(
    (state: RootState) => state.notification
  );
 
  const prevCount = useRef(unreadCount);
  const prevAllMessage = useRef(allMessage)
  // unlock audio on first user interaction
  useEffect(() => {
    const unlock = () => {
      if (audioRef.current && !audioEnabled) {
        audioRef.current
          .play()
          .then(() => {
            audioRef.current?.pause();
            audioRef.current!.currentTime = 0;
            setAudioEnabled(true);
          })
          .catch(() => {});
      }
    };
    window.addEventListener("click", unlock);
    return () => window.removeEventListener("click", unlock);
  }, [audioEnabled]);
  useEffect(()=>{
     if(!socket)return 
     const handleError = (response:{success:boolean,message:string}) =>{
       toast.error(response.message)
     }
     socket.on("notification-error",handleError)
     return ()=>{
      socket.off("notification-error")
     }
  },[socket])
  useEffect(() => {
    if (!audioEnabled) {
      prevCount.current = unreadCount; 
      return;
    }
    if(unreadCount !== prevCount.current || allMessage !== prevAllMessage.current){
      audioRef.current?.play().catch(() => {});
    }
    prevCount.current = unreadCount; 
    prevAllMessage.current = allMessage
  }, [unreadCount, audioEnabled,allMessage]);
  const clearAllNotification = () =>{
    if(!socket) return 
    socket.emit("clear-all",{user_id:currUser?.u_id},(data:{success:boolean})=>{
       if(data.success){
         dispatch(clearNotifications())
       }
    })
  }
  return (
    <div className="relative">
      <audio ref={audioRef} src="/audio.mp3" preload="auto" />

      {/* Bell Button */}
      <button
        onClick={() => setOpen(!open)}
        style={{
          width: 28, height: 28, borderRadius: 8,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'rgba(255,255,255,0.06)', border: 'none',
          color: 'rgba(255,255,255,0.5)', cursor: 'pointer',
          position: 'relative', transition: 'background 0.15s'
        }}
        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.12)')}
        onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.06)')}
      >
           <svg
            xmlns="http://www.w3.org/2000/svg"
            width={20}
            height={20}
            fill="none"
            viewBox="0 0 24 24"
            stroke="blue"
            strokeWidth={2}
           >
          <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
          />
          </svg>

        {/* Badge */}
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute', top: -4, right: -4,
            minWidth: 16, height: 16, borderRadius: 99,
            background: '#ef4444', color: 'white',
            fontSize: 9, fontWeight: 700,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '0 3px'
          }}>
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div style={{
          position: 'absolute', right: 0, top: 36,
          width: 280, background: '#1e2128',
          borderRadius: 12, border: '1px solid rgba(255,255,255,0.08)',
          zIndex: 50, overflow: 'hidden',
          boxShadow: '0 8px 32px rgba(0,0,0,0.4)'
        }}>
          {/* Header */}
          <div style={{ padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.8)' }}>
              Notifications
            </span>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
              <span style={{ fontSize: 10, color: 'white' }}>
                {unreadCount} unread
              </span>
            )}
            <button className="px-1.5 py-1 rounded bg-white text-black text-sm cursor-pointer" onClick={clearAllNotification}>Clear All </button>
            </div>
          </div>

          {/* List */}
          {notifications.length === 0 ? (
            <div style={{ padding: '32px 16px', textAlign: 'center', color: 'rgba(255,255,255,0.25)', fontSize: 12 }}>
              No notifications
            </div>
          ) : (
            <div style={{ maxHeight: 320, overflowY: 'auto' }}>
              {notifications.map((n: any, index: number) => (
                <div
                  key={n.id ?? index}
                  onClick={() => {
                    // dispatch(markNotificationsRead(n.conversation_id))
                    if(!socket) return 
                    setOpen(false)
                    socket?.emit('read-notification',{
                      conversationid:n.conversationid,
                      from_user_id:n.from_user_id,
                      to_user_id:currUser?.u_id
                    })
                    router.push(`/chats/${n.from_user_id}`)
                  }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '10px 16px', cursor: 'pointer',
                    borderBottom: '1px solid rgba(255,255,255,0.04)',
                    background: !n.is_read ? 'rgba(99,102,241,0.08)' : 'transparent',
                    transition: 'background 0.15s'
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
                  onMouseLeave={e => (e.currentTarget.style.background = !n.is_read ? 'rgba(99,102,241,0.08)' : 'transparent')}
                >
                  {/* Avatar */}
                  <div style={{ position: 'relative', flexShrink: 0 }}>
                    {n.profile_picture ? (
                      <img
                        src={n.profile_picture}
                        alt={n.sender}
                        style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover' }}
                      />
                    ) : (
                      <div style={{
                        width: 36, height: 36, borderRadius: '50%',
                        background: 'rgba(99,102,241,0.2)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: '#818cf8', fontSize: 13, fontWeight: 600
                      }}>
                        {n.sender?.[0]?.toUpperCase() ?? '?'}
                      </div>
                    )}
                    {/* count badge on avatar */}
                    {n.total > 0 && (
                      <span style={{
                        position: 'absolute', top: -4, right: -4,
                        minWidth: 16, height: 16, borderRadius: 99,
                        background: '#ef4444', color: 'white',
                        fontSize: 9, fontWeight: 700,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        padding: '0 3px'
                      }}>
                        {n.total}
                      </span>
                    )}
                  </div>

                  {/* Content */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.8)', margin: '0 0 2px' }}>
                      {n.sender ?? `User ${n.from_user_id}`}
                    </p>
                    <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {n.total > 1 ? `${n.total} new messages` : n.message_preview}
                    </p>
                  </div>

                  {/* Unread dot */}
                  {!n.is_read && (
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#818cf8', flexShrink: 0 }} />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}