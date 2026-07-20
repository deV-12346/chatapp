"use client"
import React, { Dispatch, memo, RefObject, useRef, useState } from 'react'
import { Contact, LocalMedia } from '../types'

interface ChatInputProps {
  input: string
  contact: Contact | null
  isJoining: boolean
  inputRef: RefObject<HTMLInputElement | null>
  onChange: (val: string) => void
  onSend: (media?: LocalMedia[]) => void,
  mediaFiles:LocalMedia[];
  setMediaFiles:Dispatch<React.SetStateAction<LocalMedia[]>>
}

 function ChatInput({
  input,
  contact,
  isJoining,
  inputRef,
  onChange,
  onSend,
  mediaFiles,
  setMediaFiles
}: ChatInputProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  console.log("input box rerender")
  const canSend = (!!input.trim() || mediaFiles?.length > 0) && !!contact && !isJoining

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) handleSend()
  }

  const handleSend = () => {
    if (!canSend) return
    onSend(mediaFiles.length > 0 ? mediaFiles : undefined)
    try {
      
    } catch (error) {
      
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    if (!files.length) return

    const newMedia: LocalMedia[] = files.map(file => ({
      id: `${Date.now()}-${Math.random()}`,
      file,
      preview: URL.createObjectURL(file),
      type: file.type.startsWith('video/') ? 'video' : 'image',
    }))

    setMediaFiles(prev => [...prev, ...newMedia].slice(0, 10)) // max 10
    if (fileRef.current) fileRef.current.value = ''
  }

  const removeMedia = (id: string) => {
    setMediaFiles(prev => {
      const item = prev.find(m => m.id === id)
      if (item) URL.revokeObjectURL(item.preview)
      return prev.filter(m => m.id !== id)
    })
  }

  return (
    <div className="shrink-0 bg-white" style={{ borderTop: '1px solid #f1f5f9' }}>

      {/* ── Media preview strip ── */}
      {mediaFiles?.length > 0 && (
        <div className="px-3 md:px-6 pt-3">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center gap-2 overflow-x-auto pb-2" style={{ scrollbarWidth: 'none' }}>
              {mediaFiles.map((m) => (
                <div
                  key={m.id}
                  className="relative shrink-0 rounded-xl overflow-hidden"
                  style={{ width: 72, height: 72, background: '#f1f5f9' }}
                >
                  {m.type === 'image' ? (
                    <img src={m.preview} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center" style={{ background: '#1e293b' }}>
                      <svg xmlns="http://www.w3.org/2000/svg" width={24} height={24} fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 010 1.972l-11.54 6.347a1.125 1.125 0 01-1.667-.986V5.653z" />
                      </svg>
                      {/* Video type label */}
                      <span className="absolute bottom-1 left-1 text-[9px] font-bold text-white bg-black/50 px-1 rounded">
                        VID
                      </span>
                    </div>
                  )}

                  {/* Remove button */}
                  <button
                    onClick={() => removeMedia(m.id)}
                    style={{
                      position: 'absolute', top: 3, right: 3,
                      width: 18, height: 18, borderRadius: '50%',
                      background: 'rgba(0,0,0,0.65)', border: 'none',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      cursor: 'pointer', padding: 0,
                    }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width={9} height={9} fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>

                  {/* Image index */}
                  <span
                    className="absolute bottom-1 right-1 text-[9px] font-bold text-white"
                    style={{ background: 'rgba(0,0,0,0.45)', borderRadius: 4, padding: '1px 4px' }}
                  >
                    {m.type === 'image' ? '🖼' : '🎬'}
                  </span>
                </div>
              ))}

              {/* Add more button */}
              {mediaFiles.length < 10 && (
                <button
                  onClick={() => fileRef.current?.click()}
                  className="shrink-0 rounded-xl flex flex-col items-center justify-center gap-1 transition-colors"
                  style={{ width: 72, height: 72, background: '#f8fafc', border: '1.5px dashed #cbd5e1', cursor: 'pointer' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = '#818cf8'; e.currentTarget.style.background = '#f5f3ff' }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = '#cbd5e1'; e.currentTarget.style.background = '#f8fafc' }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width={18} height={18} fill="none" viewBox="0 0 24 24" stroke="#94a3b8" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                  </svg>
                  <span style={{ fontSize: 9, color: '#94a3b8', fontWeight: 600 }}>Add</span>
                </button>
              )}
            </div>

            {/* Count label */}
            <p style={{ fontSize: 10, color: '#94a3b8', marginBottom: 6 }}>
              {mediaFiles.length} file{mediaFiles.length > 1 ? 's' : ''} selected
              {mediaFiles.length === 10 && ' · max reached'}
            </p>
          </div>
        </div>
      )}

      {/* ── Input row ── */}
      <div className="px-3 md:px-6 py-3 md:py-4">
        <div className="max-w-3xl mx-auto flex items-center gap-2 md:gap-3">

          {/* Emoji */}
          <GhostButton title="Emoji">
            <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </GhostButton>

          {/* Text input */}
          <div
            className="flex-1 flex items-center px-4 py-2.5 rounded-2xl transition-all"
            style={{ background: '#f8fafc', border: '1.5px solid #e2e8f0' }}
            onFocusCapture={e => (e.currentTarget.style.borderColor = '#818cf8')}
            onBlurCapture={e => (e.currentTarget.style.borderColor = '#e2e8f0')}
          >
            <input
              ref={inputRef}
              type="text"
              placeholder={contact ? `Message ${contact.username}...` : 'Select a user to chat...'}
              disabled={!contact || isJoining}
              className="flex-1 bg-transparent text-sm outline-none disabled:cursor-not-allowed"
              style={{ color: '#1e293b' }}
              value={input}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>

          {/* Media attach */}
          <GhostButton title="Send image or video" onClick={() => fileRef.current?.click()}>
            <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
            </svg>
          </GhostButton>

          {/* Hidden file input */}
          <input
            ref={fileRef}
            type="file"
            accept="image/*,video/*"
            multiple
            className="hidden"
            onChange={handleFileChange}
          />

          {/* Send */}
          <button
            onClick={handleSend}
            disabled={!canSend}
            aria-label="Send message"
            style={{
              width: 40, height: 40, borderRadius: 12,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0, border: 'none', padding: 0,
              background: canSend ? '#6366f1' : '#e2e8f0',
              boxShadow: canSend ? '0 4px 14px rgba(99,102,241,0.4)' : 'none',
              cursor: canSend ? 'pointer' : 'not-allowed',
              transition: 'background 0.15s, box-shadow 0.15s, transform 0.1s',
            }}
            onMouseEnter={e => { if (canSend) e.currentTarget.style.background = '#4f46e5' }}
            onMouseLeave={e => { if (canSend) e.currentTarget.style.background = '#6366f1' }}
            onMouseDown={e => { if (canSend) e.currentTarget.style.transform = 'scale(0.92)' }}
            onMouseUp={e => { e.currentTarget.style.transform = 'scale(1)' }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width={16} height={16} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} style={{ color: canSend ? '#fff' : '#94a3b8' }}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}
export default memo(ChatInput)
/* ── Ghost icon button ── */
function GhostButton({ children, title, onClick }: { children: React.ReactNode; title?: string; onClick?: () => void }) {
  return (
    <button
      title={title}
      onClick={onClick}
      style={{
        width: 36, height: 36, borderRadius: 10,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'transparent', border: 'none',
        color: '#94a3b8', cursor: 'pointer', padding: 0, flexShrink: 0,
        transition: 'background 0.15s, color 0.15s',
      }}
      onMouseEnter={e => { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.color = '#64748b' }}
      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#94a3b8' }}
    >
      {children}
    </button>
  )
}
