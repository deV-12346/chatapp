"use client"
import dayjs from 'dayjs'
import { Contact, AVATAR_COLORS } from './types'
import utc from 'dayjs/plugin/utc'
import timezone from 'dayjs/plugin/timezone'
dayjs.extend(utc)    
dayjs.extend(timezone)
interface ChatHeaderProps {
  typing: boolean
  contact: Contact | null
  colorIndex: number
  isJoining: boolean
  onMenuClick?: () => void
}
const dateEditor = (date:Date) =>{
   if (!date) return ""
   const input =  new Date(date)
   const now = new Date()
   const istoday =
   input.getFullYear() === now.getFullYear() && 
   input.getMonth() === now.getMonth() && 
   input.getDate() === now.getDate()
   const yesterday = new Date(now)
   yesterday.setDate(now.getDate()-1)
   const isyesterday =  
   input.getFullYear() === yesterday.getFullYear() && 
   input.getMonth() === yesterday.getMonth() && 
   input.getDate() === yesterday.getDate()
   if(istoday) return "today"
   if(isyesterday) return "yesterday"
   return input.toLocaleDateString()
}
export default function ChatHeader({ typing, contact, colorIndex, isJoining, onMenuClick }: ChatHeaderProps) {
  const avatarColor = AVATAR_COLORS[colorIndex % AVATAR_COLORS.length]

  return (
    <div
      className="shrink-0 flex items-center gap-2 px-4 md:px-6"
      style={{ height: 65, borderBottom: '1px solid #f1f5f9', background: '#fff' }}
    >
      {contact ? (
        <>
          {/* Mobile hamburger */}
          <button
            className="md:hidden shrink-0"
            onClick={onMenuClick}
            style={{
              width: 36, height: 36, borderRadius: 10,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'transparent', border: 'none',
              color: '#64748b', cursor: 'pointer', padding: 0,
            }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width={18} height={18} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          {/* Avatar */}
          <div className="relative shrink-0">
            {contact.profile_picture ? (
              <img
                src={contact.profile_picture}
                alt={contact.username}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover"
              />
            ) : (
              <div className={`w-10 h-10 rounded-full ${avatarColor} flex items-center justify-center text-white font-bold text-sm`}>
                {contact.username?.[0]?.toUpperCase()}
              </div>
            )}
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-white" />
          </div>

          {/* Name + status */}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-900 truncate">{contact.username}</p>
            <p className="text-sm font-medium" style={{ color: isJoining ? '#94a3b8' : '#10b981' }}>
              { 
              isJoining ? 'Connecting...' :
              typing ? (
              <span className="flex items-center gap-1">
                <span>typing</span>
                <span className="flex items-center gap-0.5">
                  <span className="w-0.75 h-0.75 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-0.75 h-0.75 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-0.75 h-0.75 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </span>
              </span>
              ) :
              contact.status === "online" ? 
              "Active Now" : 
              `Last seen ${dateEditor(contact.last_seen)} at ${dayjs.utc(contact.last_seen).tz("Asia/Kolkata").format("h:mm A")}`}
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-1">
            <IconButton title="Search">
              <svg xmlns="http://www.w3.org/2000/svg" width={16} height={16} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
              </svg>
            </IconButton>
            <IconButton title="More options">
              <svg xmlns="http://www.w3.org/2000/svg" width={16} height={16} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 12a.75.75 0 11-1.5 0 .75.75 0 011.5 0zM12.75 12a.75.75 0 11-1.5 0 .75.75 0 011.5 0zM18.75 12a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
              </svg>
            </IconButton>
          </div>
        </>
      ) : (
        <p className="text-sm" style={{ color: '#94a3b8' }}>Select a conversation</p>
      )}
    </div>
  )
}

/* ── Small reusable icon button ── */
function IconButton({ children, title }: { children: React.ReactNode; title?: string }) {
  return (
    <button
      title={title}
      style={{
        width: 36, height: 36, borderRadius: 10,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'transparent', border: 'none',
        color: '#94a3b8', cursor: 'pointer', padding: 0,
        transition: 'background 0.15s, color 0.15s',
      }}
      onMouseEnter={e => { e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.color = '#475569' }}
      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#94a3b8' }}
    >
      {children}
    </button>
  )
}
