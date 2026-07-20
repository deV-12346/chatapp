"use client"
import Link from 'next/link'
import { Contact, AVATAR_COLORS } from '../types'

interface DMListProps {
  contacts: Contact[] | null
  isLoading: boolean
  activeId: number
  search: string
  onSelect?: (id:number) => void,
}
const dateEditor = (date:Date) =>{
   if (!date) return ""
   const input =  new Date(date)
   const now = new Date()
   const istoday =
   input.getFullYear() === now.getFullYear() && 
   input.getMonth() === now.getMonth() && 
   input.getDate() === now.getDate()
   if(istoday) return date.toLocaleTimeString([],
    {
      hour: "2-digit",
      minute: "2-digit",
    })
   const yesterday = new Date(now)
   yesterday.setDate(now.getDate()-1)
   const isyesterday =  
   input.getFullYear() === yesterday.getFullYear() && 
   input.getMonth() === yesterday.getMonth() && 
   input.getDate() === yesterday.getDate()
   if(isyesterday) return "yesterday"
   return input.toLocaleDateString([],
      {
         month: "short",
         day: "numeric",
      })
}
export default function DMList({ contacts, isLoading, activeId, search, onSelect }: DMListProps) {
  const filtered = contacts?.filter((c) =>
    c?.username?.toLowerCase().includes(search.toLowerCase()) ||
    c?.email?.toLowerCase().includes(search.toLowerCase())
  )
  if (isLoading) {
    return (
      <div className="flex justify-center py-10">
        <div className="w-5 h-5 rounded-full border-2 animate-spin" style={{ borderColor: '#818cf8', borderTopColor: 'transparent' }} />
      </div>
    )
  }

  if (!filtered?.length) {
    return (
      <div className="flex flex-col items-center justify-center py-10 gap-2 text-center px-4">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(52,211,153,0.08)' }}>
          <svg xmlns="http://www.w3.org/2000/svg" width={18} height={18} fill="none" viewBox="0 0 24 24" stroke="#34d399" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        </div>
        <p className="text-xs" style={{ color: 'rgba(255,255,255,0.25)' }}>No conversations yet</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-0.5">
      {filtered.map((c, i) => {
        const isActive = c.u_id === activeId
      // DMList mein
        return (
          <Link
            key={c.u_id}
            href={`/chats/${c.u_id}`}
            onClick={() => onSelect?.(c.u_id)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all"
            style={{
              background: isActive ? 'rgba(129,140,248,0.15)' : 'transparent',
              borderLeft: isActive ? '2px solid #818cf8' : '2px solid transparent',
            }}
          >
            {/* Avatar */}
            <div className="relative shrink-0">
              {c.profile_picture ? (
                <img src={c.profile_picture} alt={c.username} referrerPolicy="no-referrer" className="w-9 h-9 rounded-full object-cover" />
              ) : (
                <div className={`w-9 h-9 rounded-full ${AVATAR_COLORS[i % AVATAR_COLORS.length]} flex items-center justify-center text-white font-semibold text-xs`}>
                  {c.username?.[0]?.toUpperCase()}
                </div>
              )}
              {c.status === 'online' && (
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400" style={{ border: '2px solid #1a1d23' }} />
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-1">
                <p className="text-[13px] font-medium truncate" style={{ color: isActive ? '#a5b4fc' : 'rgba(255,255,255,0.8)' }}>
                  {c.username}
                </p>
                {c.last_message_time && (
                <span className="text-[10px] shrink-0" style={{ color: 'rgba(255,255,255,0.9)' }}>
                  {dateEditor(new Date(c.last_message_time))}
                </span>
                )}
              </div>
              <div className="flex items-center justify-between gap-1">
                <p className="text-[11px] truncate" style={{ color: 'rgba(255,255,255,0.28)' }}>
                  {c.last_message || c.email}
                </p>
                {c.unreadCount > 0 && (
                  <span
                    className="shrink-0 min-w-[18px] h-[18px] rounded-full flex items-center justify-center text-[10px] font-bold px-1"
                    style={{ background: '#6366f1', color: '#fff' }}
                  >
                    {c.unreadCount > 99 ? '99+' : c.unreadCount}
                  </span>
                )}
              </div>
            </div>
          </Link>
        )
      })}
    </div>
  )
}
