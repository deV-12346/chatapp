"use client"

import { TypingInterface } from "@/src/components/GroupChatPage/group"
import { AVATAR_COLORS } from "@/src/components/chat/types"

interface Props {
  group: any
  typing: TypingInterface[]
  memberCount: number
  isJoining: boolean
  showMembers: boolean
  setShowMembers: React.Dispatch<React.SetStateAction<boolean>>
  onMenuClick: () => void
  conversationId: number
}

export default function GroupChatHeader({
  group,
  typing,
  memberCount,
  isJoining,
  showMembers,
  setShowMembers,
  onMenuClick,
  conversationId
}: Props) {

  const groupColor =
    AVATAR_COLORS[conversationId % AVATAR_COLORS.length]

  return (
    <div
      className="shrink-0 flex items-center gap-3 px-4 md:px-5"
      style={{
        height: 65,
        borderBottom: "1px solid #f1f5f9",
        background: "#fff"
      }}
    >

      <button
        className="md:hidden shrink-0"
        onClick={onMenuClick}
      >
        ☰
      </button>

      <div className="relative shrink-0">
        {group?.groupimage ? (
          <img
            src={group.groupimage}
            alt={group.group_name}
            className="w-10 h-10 rounded-xl object-cover"
          />
        ) : (
          <div
            className={`w-10 h-10 rounded-xl ${groupColor} flex items-center justify-center text-white font-bold text-sm`}
          >
            {group?.group_name?.[0]?.toUpperCase() ?? "#"}
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-900 truncate">
          {group?.group_name ?? "Group"}
        </p>

        <p className="text-xs text-gray-400">
          {isJoining
            ? "Connecting..."
            : typing.length > 0
            ? "typing..."
            : `${memberCount} members`}
        </p>
      </div>

      <button
        onClick={() => setShowMembers(v => !v)}
        className="text-sm text-indigo-500"
      >
        Members
      </button>
    </div>
  )
}