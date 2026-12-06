"use client"

import { TypingInterface } from "@/src/components/GroupChatPage/group"
import { formatDateDivider, formatTime } from "@/src/components/chat/types"
import { GMessage } from "@/src/store/slices/groupSlice"
import Image from "next/image"

interface Props {
  messages: GMessage[]
  currentUserId?: number
  typing: TypingInterface[]
  bottomRef: React.RefObject<HTMLDivElement | null>
}

export default function GroupMessageList({
  messages,
  currentUserId,
  typing,
  bottomRef
}: Props) {

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50">
      <div className="max-w-3xl mx-auto px-4 py-4">

        {messages?.map((msg, i) => {

          const isMe = msg.u_id === currentUserId

          const prevMsg = messages[i - 1]

          const showDivider =
            !prevMsg ||
            formatDateDivider(String(msg.created_at)) !==
            formatDateDivider(String(msg.created_at))

          return (
            <div key={msg.msg_id}>

              {showDivider && (
                <div className="text-center my-5">
                  <span className="text-xs text-gray-400">
                    {formatDateDivider(String(msg.created_at))}
                  </span>
                </div>
              )}

              <div
                className={`flex mb-3 ${
                  isMe ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[70%] px-4 py-2 rounded-2xl text-sm ${
                    isMe
                      ? "bg-indigo-500 text-white"
                      : "bg-white text-gray-800"
                  }`}
                >
                  {!isMe && (
                    <p className="text-xs font-semibold text-indigo-500 mb-1">
                      {msg.username}
                    </p>
                  )}

                  <p>{msg.content}</p>

                  <p
                    className={`text-[10px] mt-1 ${
                      isMe ? "text-indigo-100" : "text-gray-400"
                    }`}
                  >
                    {formatTime(String(msg.created_at))}
                  </p>
                </div>
              </div>
            </div>
          )
        })}

        {typing.length > 0 && (
          <div className="flex gap-1 items-center">
            {typing.map((user)=>(
                <div className="w-8 flex shrink-0" key={user.user_id}>
                      {user?.profile_picture ? (
                        <img
                          src={user.profile_picture}
                          alt={user.username}
                          referrerPolicy="no-referrer"
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      ) : (
                        <div
                          className={`w-8 h-8 rounded-full bg-black flex items-center justify-center text-white text-xs font-semibold`}
                        >
                          {user?.username?.[0]?.toUpperCase()}
                        </div>
                      )}
                  </div>
            ))}
            <h1 className="text-gray-600 font-medium text-sm">typing ...</h1>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  )
}