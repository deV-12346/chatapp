"use client"
import Link from 'next/link'
import { AVATAR_COLORS } from '../types'
import { GroupInterface } from '@/src/store/slices/groupSlice'


interface GroupListProps {
  groups: GroupInterface[] | null
  isLoading: boolean
  activeId: number
  search: string
  onSelect?: (id:number) => void
  onCreateClick: () => void
}

export default function GroupList({ groups, isLoading, activeId, search, onSelect, onCreateClick }: GroupListProps) {
  const filtered = groups?.filter((g) =>
    g.group_name?.toLowerCase().includes(search.toLowerCase())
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
      <div className="flex flex-col items-center justify-center py-10 gap-3 text-center px-4">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(99,102,241,0.1)' }}>
          <svg xmlns="http://www.w3.org/2000/svg" width={18} height={18} fill="none" viewBox="0 0 24 24" stroke="#818cf8" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
          </svg>
        </div>
        <p className="text-xs" style={{ color: 'rgba(255,255,255,0.25)' }}>No groups yet</p>
        <button
          onClick={onCreateClick}
          style={{ fontSize: 11, fontWeight: 600, color: '#818cf8', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
        >
          + Create one
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-0.5">
      {filtered.map((g, i) => {
        const isActive = g.group_id === activeId
        const memberCount = g.members.length ?? (g.members as unknown[])?.length ?? 0

        return (
          <Link
            key={g.group_id}
            href={`/chats/group/${g.conversation_id}`}
            onClick={() => onSelect?.(g.group_id)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all"
            style={{
              background: isActive ? 'rgba(129,140,248,0.15)' : 'transparent',
              borderLeft: isActive ? '2px solid #818cf8' : '2px solid transparent',
            }}
          >
            {/* Group avatar — rounded square to distinguish from DM */}
            <div className="relative shrink-0">
              {g.groupimage ? (
                <img src={g.groupimage} alt={g.group_name} referrerPolicy="no-referrer" className="w-9 h-9 rounded-xl object-cover" />
              ) : (
                <div className={`w-9 h-9 rounded-xl ${AVATAR_COLORS[i % AVATAR_COLORS.length]} flex items-center justify-center text-white font-semibold text-xs`}>
                  {g.group_name?.[0]?.toUpperCase()}
                </div>
              )}
              {/* Group icon badge */}
              <span
                className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full flex items-center justify-center"
                style={{ background: '#6366f1', border: '2px solid #1a1d23' }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width={7} height={7} fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
                </svg>
              </span>
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-1">
                <p className="text-[13px] font-medium truncate" style={{ color: isActive ? '#a5b4fc' : 'rgba(255,255,255,0.8)' }}>
                  {g.group_name}
                </p>
                {g.last_message_time && (
                  <span className="text-[10px] shrink-0" style={{ color: 'rgba(255,255,255,0.2)' }}>
                    {g.last_message_time}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between gap-1">
                <p className="text-[11px] truncate" style={{ color: 'rgba(255,255,255,0.28)' }}>
                  {g.last_message || `${memberCount} members`}
                </p>
                {(g.unread_count ?? 0) > 0 && (
                  <span
                    className="shrink-0 min-w-[18px] h-[18px] rounded-full flex items-center justify-center text-[10px] font-bold px-1"
                    style={{ background: '#6366f1', color: '#fff' }}
                  >
                    {(g.unread_count ?? 0) > 99 ? '99+' : g.unread_count}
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
