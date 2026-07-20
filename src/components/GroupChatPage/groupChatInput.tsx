// components/group-chat/GroupChatInput.tsx

"use client"

interface Props {
  input: string
  setInput: React.Dispatch<React.SetStateAction<string>>
  sendMessage: () => void
  isJoining: boolean
  groupName?: string
}

export default function GroupChatInput({
  input,
  setInput,
  sendMessage,
  isJoining,
  groupName
}: Props) {

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === 'Enter') {
      sendMessage()
    }
  }

  return (
    <div className="border-t bg-white px-4 py-3">

      <div className="max-w-3xl mx-auto flex gap-3">

        <input
          value={input}
          disabled={isJoining}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={`Message ${groupName || 'group'}...`}
          className="flex-1 border rounded-xl px-4 py-3 outline-none"
        />

        <button
          onClick={sendMessage}
          disabled={!input.trim()}
          className="bg-indigo-500 text-white px-5 rounded-xl disabled:opacity-50"
        >
          Send
        </button>
      </div>
    </div>
  )
}