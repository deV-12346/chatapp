"use client"

import { useRouter } from "next/navigation"
import { memo, useCallback, useEffect, useState } from "react"
import { Contact } from "../types"
import CreateGroupModal, { GroupFormData } from "../modals/CreateGroupModal"
import { useCreateGroupMutation } from "@/src/services/group"
import { ErrorInterface } from "@/src/app/register/page"
import DMList from "./DMList"
import GroupList from "./GroupList"
import { GroupInterface } from "@/src/store/slices/groupSlice"

interface ChatSidebarProps {
  contacts?: Contact[] | null
  groups?: GroupInterface[] | null
  activeId: number
  activeType?: "dm" | "group"  
  isLoading: boolean
  isConnected: Record<string,boolean>
  currentUser: {
    u_id?: number
    username: string
    email: string
  } | null
  onContactSelect?: (id: number, type: "dm" | "group") => void
}

function ChatSidebar({
  contacts,
  groups,
  activeId,
  activeType,      
  isLoading,
  isConnected,
  currentUser,
  onContactSelect,
}: ChatSidebarProps) {
  const router = useRouter()
  const [search, setSearch] = useState("")
  const [groupModalOpen, setGroupModalOpen] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [activeChat, setActiveChat] = useState<{ id: number; type: "dm" | "group" }>({
    id: activeId,
    type: activeType ?? "dm",
  })

  console.log("side bar rerender")
  const [activeTab, setActiveTab] = useState<"dm" | "group">(activeType ?? "dm")

  const [createGroup] = useCreateGroupMutation()
  
  useEffect(() => {
  if (activeType) {
    setActiveTab(activeType)
    setActiveChat(prev => ({ ...prev, type: activeType }))
  }
  }, [activeType])
  const dmCount = contacts?.length ?? 0
  const groupCount = groups?.length ?? 0

  const handleGroupSubmit = useCallback(async (data: GroupFormData) => {
    setIsCreating(true)
    try {
      const formData = new FormData()
      formData.append("groupName", data.groupName)
      formData.append("groupDescription", data.groupDescription)
      if (data.image) {
        formData.append("image", data.image)
      }
      formData.append("users", JSON.stringify(data?.users))

      const response = await createGroup(formData).unwrap()

      if (response) {
        setIsCreating(false)
        setGroupModalOpen(false)
        setActiveTab("group")
      }
    } catch (err) {
      const e = err as ErrorInterface
      const msg = Array.isArray(e.data?.message) ? e.data.message[0] : e.data?.message
      setError(msg || "Something went wrong")
      setIsCreating(false)
    }
  },[createGroup])
  const closeGroupModal = useCallback(()=>{
   setGroupModalOpen(false)
   setError(null)
},[])
  return (
    <>
      <CreateGroupModal
        error={error}
        isOpen={groupModalOpen}
        onClose={closeGroupModal}
        contacts={contacts ?? null}
        currentUserId={currentUser?.u_id}
        onSubmit={handleGroupSubmit}
        isCreating={isCreating}
      />

      <aside
        className="flex flex-col w-full md:w-[280px] h-full"
        style={{ background: "#1a1d23" }}
      >
        {/* HEADER */}
        <div
          className="flex items-center justify-between px-4 py-4"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
        >
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push("/")}
              style={{
                width: 28, height: 28, borderRadius: 8,
                display: "flex", alignItems: "center", justifyContent: "center",
                background: "rgba(255,255,255,0.06)", border: "none",
                color: "rgba(255,255,255,0.5)", cursor: "pointer", padding: 0,
              }}
            >
              ←
            </button>
            <span className="text-sm font-semibold" style={{ color: "rgba(255,255,255,0.9)" }}>
              Messages
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* STATUS */}
            <div
              className="flex items-center gap-1.5 px-2 py-1 rounded-full text-[11px] font-medium"
              style={{
                background: isConnected ? "rgba(52,211,153,0.12)" : "rgba(255,255,255,0.06)",
                color: isConnected ? "#34d399" : "rgba(255,255,255,0.3)",
              }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ background: isConnected ? "#34d399" : "rgba(255,255,255,0.2)" }}
              />
              {isConnected ? "Online" : "Offline"}
            </div>

            {/* CREATE GROUP */}
            <button
              onClick={() => setGroupModalOpen(true)}
              title="New Group"
              style={{
                width: 28, height: 28, borderRadius: 8,
                display: "flex", alignItems: "center", justifyContent: "center",
                background: "rgba(99,102,241,0.15)", border: "none",
                color: "#818cf8", cursor: "pointer", padding: 0,
              }}
            >
              +
            </button>
          </div>
        </div>

        {/* SEARCH */}
        <div className="px-3 py-3">
          <div
            className="flex items-center gap-2 rounded-xl px-3 py-2.5"
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.07)",
            }}
          >
            <input
              type="text"
              placeholder={activeTab === "dm" ? "Search people..." : "Search groups..."}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 bg-transparent text-xs outline-none"
              style={{ color: "rgba(255,255,255,0.7)", caretColor: "#818cf8" }}
            />
          </div>
        </div>

        {/* TABS */}
        <div className="flex items-center gap-2 px-3 pb-3">
          {(["dm", "group"] as const).map((tab) => {
            const isActive = activeTab === tab
            const count = tab === "dm" ? dmCount : groupCount

            return (
              <button
                key={tab}
                onClick={() => {
                  setActiveTab(tab)
                  setSearch("")
                }}
                style={{
                  flex: 1, height: 32, borderRadius: 10,
                  border: "none", cursor: "pointer", fontSize: 12, fontWeight: 600,
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                  background: isActive
                    ? tab === "dm" ? "rgba(52,211,153,0.15)" : "rgba(99,102,241,0.2)"
                    : "rgba(255,255,255,0.04)",
                  color: isActive
                    ? tab === "dm" ? "#34d399" : "#a5b4fc"
                    : "rgba(255,255,255,0.35)",
                }}
              >
                {tab === "dm" ? "DM" : "Groups"}
                {count > 0 && <span>{count}</span>}
              </button>
            )
          })}
        </div>

        {/* LIST */}
        <div className="flex-1 overflow-y-auto px-2 pb-3">
          {activeTab === "dm" ? (
            <DMList
              contacts={contacts || []}
              isLoading={isLoading}
              activeId={activeChat.type === "dm" ? activeChat.id : 0}
              search={search}
              onSelect={(id: number) => {
                setActiveChat({ id, type: "dm" })
                // ✅ activeTab set karne ki zaroorat nahi — already "dm" tab mein ho
                onContactSelect?.(id, "dm")
              }}
            />
          ) : (
            <GroupList
              groups={groups || []}
              isLoading={isLoading}
              activeId={activeChat.type === "group" ? activeChat.id : 0}
              search={search}
              onSelect={(id: number) => {
                setActiveChat({ id, type: "group" })
                // ✅ activeTab set karne ki zaroorat nahi — already "group" tab mein ho
                onContactSelect?.(id, "group")
              }}
              onCreateClick={() => setGroupModalOpen(true)}
            />
          )}
        </div>

        {/* FOOTER */}
        {currentUser && (
          <div
            className="px-3 py-3 flex items-center gap-3"
            style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
          >
            <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white font-semibold text-xs shrink-0">
              {currentUser.username?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold truncate" style={{ color: "rgba(255,255,255,0.8)" }}>
                {currentUser.username}
              </p>
              <p className="text-[10px] truncate" style={{ color: "rgba(255,255,255,0.3)" }}>
                {currentUser.email}
              </p>
            </div>
            <div
              className="w-2 h-2 rounded-full shrink-0"
              style={{ background: isConnected ? "#34d399" : "rgba(255,255,255,0.2)" }}
            />
          </div>
        )}
      </aside>
    </>
  )
}
export default  memo(ChatSidebar)
