"use client"
import { useEffect} from 'react'
import { useGetAllUsersQuery } from '@/src/services/user'
import { useGetAllGroupsQuery } from '@/src/services/group'
import { useDispatch, useSelector } from 'react-redux'
import { RootState } from '@/src/store'
import ChatSidebar from '@/src/components/chat/sidebar/ChatSidebar'
import { addContact, statusUpdate } from '@/src/store/slices/chatSlice'
import { StatusUpdateType } from '@/src/types/chats'
import { addGroup } from '@/src/store/slices/groupSlice'
import { useSocket } from '@/src/context/socketProvider'

const usersInitialized = { current: false }
const groupsInitialized = { current: false }

export default function ChatsPage() {
  const dispatch = useDispatch()

  // ── 1. Users fetch  ──────────────────
  const { data: usersData, isLoading: usersLoading } = useGetAllUsersQuery(
    {},
    {
      refetchOnMountOrArgChange: true,
      refetchOnFocus: true,
      refetchOnReconnect: true,
    }
  )
  useEffect(() => {
    if (usersData?.users && !usersInitialized.current) {
      usersInitialized.current = true
      dispatch(addContact(usersData.users))
    }
  }, [usersData?.users])

  // ── 2. Groups fetch  ─────────────────
  const { data: groupsData, isLoading: groupsLoading } = useGetAllGroupsQuery(
    {},
    {
      refetchOnMountOrArgChange: true,
      refetchOnFocus: true,
      refetchOnReconnect: true,
    }
  )

  useEffect(() => {
    if (groupsData?.groups && !groupsInitialized.current) {
      groupsInitialized.current = true
      dispatch(addGroup(groupsData.groups))
    }
  }, [groupsData?.groups])

  // ── 3. Read Redux ──────────────────────────────────
  const contacts = useSelector((state: RootState) => state.chatSlice)
  const groups = useSelector((state: RootState) => state.groupSlice)
  const currentUser = useSelector((state: RootState) => state.userSlice.user)

  // ── 4. Socket — ─────────
  const { socket, isConnected } = useSocket()

  useEffect(() => {
    if (!socket) return
    const onStatusUpdate = (data: StatusUpdateType) => {
      dispatch(statusUpdate(data))
    }
    socket.on('send-status', onStatusUpdate)
    return () => {
      socket.off('send-status', onStatusUpdate)
    }
  }, [socket])

  const isLoading = usersLoading || groupsLoading

  return (
    <div
      className="flex h-screen overflow-hidden"
      style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
    >
      {/* Sidebar — full width on mobile, fixed on desktop */}
      <div className="w-full md:w-[280px] shrink-0 flex flex-col">
        <ChatSidebar
          contacts={contacts}
          groups={groups}
          activeId={-1}
          isLoading={isLoading}
          isConnected={isConnected}
          currentUser={currentUser}
        />
      </div>

      {/* Right panel — desktop only */}
      <main
        className="hidden md:flex flex-1 flex-col items-center justify-center gap-5"
        style={{ background: '#f8fafc' }}
      >
        <div
          className="w-20 h-20 rounded-2xl flex items-center justify-center"
          style={{ background: 'rgba(99,102,241,0.08)' }}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width={36}
            height={36}
            fill="none"
            viewBox="0 0 24 24"
            stroke="#6366f1"
            strokeWidth={1.4}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
        </div>
        <div className="text-center">
          <p className="text-base font-semibold" style={{ color: '#1e293b' }}>
            Your messages
          </p>
          <p className="text-sm mt-1" style={{ color: '#94a3b8' }}>
            Select a conversation from the sidebar to start chatting
          </p>
        </div>
      </main>
    </div>
  )
}