"use client"

interface GroupHeaderProps {
  groupName: string
  groupImage?: string
  membersCount?: number
  isOnline?: boolean
  onBack?: () => void
}

export default function GroupHeader({
  groupName,
  groupImage,
  membersCount,
  isOnline,
  onBack,
}: GroupHeaderProps) {
  return (
    <div
      className="h-[72px] px-4 flex items-center justify-between shrink-0"
      style={{
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        background: "#1a1d23",
      }}
    >
      <div className="flex items-center gap-3 min-w-0">
        {/* BACK BUTTON */}
        <button
          onClick={onBack}
          className="md:hidden"
          style={{
            width: 32,
            height: 32,
            borderRadius: 10,
            border: "none",
            background: "rgba(255,255,255,0.06)",
            color: "rgba(255,255,255,0.6)",
            cursor: "pointer",
          }}
        >
          ←
        </button>

        {/* GROUP IMAGE */}
        {groupImage ? (
          <img
            src={groupImage}
            alt={groupName}
            className="w-11 h-11 rounded-full object-cover shrink-0"
          />
        ) : (
          <div
            className="w-11 h-11 rounded-full flex items-center justify-center text-white font-semibold shrink-0"
            style={{
              background:
                "linear-gradient(135deg,#6366f1,#8b5cf6)",
            }}
          >
            {groupName?.[0]?.toUpperCase()}
          </div>
        )}

        {/* INFO */}
        <div className="min-w-0">
          <h2
            className="text-sm font-semibold truncate"
            style={{
              color: "rgba(255,255,255,0.92)",
            }}
          >
            {groupName}
          </h2>

          <div className="flex items-center gap-2">
            <p
              className="text-[11px]"
              style={{
                color: "rgba(255,255,255,0.45)",
              }}
            >
              {membersCount} members
            </p>

            {isOnline && (
              <>
                <span
                  className="w-1 h-1 rounded-full"
                  style={{
                    background: "#34d399",
                  }}
                />

                <span
                  className="text-[11px]"
                  style={{
                    color: "#34d399",
                  }}
                >
                  Active
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ACTIONS */}
      <div className="flex items-center gap-2">
        {/* SEARCH */}
        <button
          style={{
            width: 34,
            height: 34,
            borderRadius: 10,
            border: "none",
            background: "rgba(255,255,255,0.06)",
            color: "rgba(255,255,255,0.5)",
            cursor: "pointer",
          }}
        >
          🔍
        </button>

        {/* MORE */}
        <button
          style={{
            width: 34,
            height: 34,
            borderRadius: 10,
            border: "none",
            background: "rgba(255,255,255,0.06)",
            color: "rgba(255,255,255,0.5)",
            cursor: "pointer",
          }}
        >
          ⋮
        </button>
      </div>
    </div>
  )
}