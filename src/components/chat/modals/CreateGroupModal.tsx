"use client"
import React, { useEffect, useRef, useState } from 'react'
import { Contact, AVATAR_COLORS } from '../types'

export type MemberRole = 'admin' | 'member'

export interface GroupMember {
  userId: number
  role: MemberRole
}

export interface GroupFormData {
  groupName: string
  groupDescription: string
  image: File | null
  users: GroupMember[]
}

interface Props {
  isOpen: boolean
  onClose: () => void
  contacts: Contact[] | null
  currentUserId: number | undefined
  onSubmit: (data: GroupFormData) => void
  isCreating?: boolean
  error: string | null
}

const STEPS = ['Details', 'Members', 'Review']

export default function CreateGroupModal({ isOpen, onClose, contacts, currentUserId, onSubmit, isCreating = false, error }: Props) {
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [image, setImage] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [members, setMembers] = useState<GroupMember[]>([])
  const [memberSearch, setMemberSearch] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isOpen) { setStep(0); setName(''); setDescription(''); setImage(null); setImagePreview(null); setMembers([]); setMemberSearch('') }
  }, [isOpen])

  useEffect(() => {
    const fn = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    if (isOpen) window.addEventListener('keydown', fn)
    return () => window.removeEventListener('keydown', fn)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const filtered = contacts?.filter(c => c.u_id !== currentUserId && (
    c.username.toLowerCase().includes(memberSearch.toLowerCase()) ||
    c.email.toLowerCase().includes(memberSearch.toLowerCase())
  )) ?? []

  const selected = contacts?.filter(c => members.some(m => m.userId === c.u_id)) ?? []
  const isSel = (uid: number) => members.some(m => m.userId === uid)
  const getRole = (uid: number): MemberRole => members.find(m => m.userId === uid)?.role ?? 'member'

  const toggleMember = (uid: number) =>
    setMembers(prev => isSel(uid) ? prev.filter(m => m.userId !== uid) : [...prev, { userId: uid, role: 'member' }])

  const toggleRole = (uid: number, e: React.MouseEvent) => {
    e.stopPropagation()
    setMembers(prev => prev.map(m => m.userId === uid ? { ...m, role: m.role === 'admin' ? 'member' : 'admin' } : m))
  }

  const canNext = step === 0 ? name.trim().length >= 2 : step === 1 ? members.length >= 1 : true

  const handleNext = () => {
    if (step < STEPS.length - 1) setStep(s => s + 1)
    else onSubmit({ groupName: name.trim(), groupDescription: description.trim(), image, users: members })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] max-h-[90vh] flex flex-col rounded-[20px] overflow-hidden bg-[#1e2128] border border-white/[0.08] shadow-2xl"
        onClick={e => e.stopPropagation()}
      >

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06] shrink-0">
          <div>
            <p className="text-sm font-semibold text-white/90 m-0">New Group</p>
            <p className="text-[11px] text-white/35 mt-0.5 m-0">Step {step + 1} of {STEPS.length} — {STEPS[step]}</p>
          </div>
          <button
            onClick={onClose}
            className="w-[30px] h-[30px] rounded-lg bg-white/[0.06] border-none text-white/50 cursor-pointer flex items-center justify-center"
          >
            <svg width={14} height={14} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Progress */}
        <div className="flex gap-1 px-5 pt-2.5 pb-1 shrink-0">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`flex-1 h-[3px] rounded-full transition-all duration-300 ${i <= step ? 'bg-indigo-500' : 'bg-white/[0.08]'}`}
            />
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">

          {/* STEP 0 — Details */}
          {step === 0 && (
            <div className="flex flex-col gap-4">
              {/* Image */}
              <div className="flex flex-col items-center gap-2">
                <button
                  onClick={() => fileRef.current?.click()}
                  className={`w-20 h-20 rounded-[20px] cursor-pointer p-0 overflow-hidden flex items-center justify-center
                    ${imagePreview ? 'bg-transparent border-none' : 'bg-indigo-500/10 border-2 border-dashed border-indigo-500/40'}`}
                >
                  {imagePreview
                    ? <img src={imagePreview} alt="" className="w-full h-full object-cover" />
                    : <svg width={28} height={28} fill="none" viewBox="0 0 24 24" stroke="#6366f1" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                      </svg>
                  }
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={e => { const f = e.target.files?.[0]; if (f) { setImage(f); setImagePreview(URL.createObjectURL(f)) } }}
                />
                <p className="text-[11px] text-white/30 m-0">{imagePreview ? 'Click to change' : 'Group photo (optional)'}</p>
              </div>

              {/* Name */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-white/50">
                  Group Name <span className="text-red-400">*</span>
                </label>
                <input
                  value={name}
                  onChange={e => setName(e.target.value)}
                  maxLength={50}
                  placeholder="e.g. Design Team, Family…"
                  className="bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-[13px] text-white/85 outline-none caret-indigo-400 focus:border-indigo-500/60 transition-colors"
                />
                <p className="text-[10px] text-white/20 text-right m-0">{name.length}/50</p>
              </div>

              {/* Description */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-white/50">
                  Description <span className="text-white/25">(optional)</span>
                </label>
                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  maxLength={200}
                  rows={3}
                  placeholder="What's this group about?"
                  className="bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-[13px] text-white/85 outline-none resize-none caret-indigo-400 focus:border-indigo-500/60 transition-colors"
                />
                <p className="text-[10px] text-white/20 text-right m-0">{description.length}/200</p>
              </div>
            </div>
          )}

          {/* STEP 1 — Members */}
          {step === 1 && (
            <div className="flex flex-col gap-3">
              {/* Chips */}
              {selected.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {selected.map((c) => (
                    <div
                      key={c.u_id}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/[0.18] text-xs font-medium text-indigo-300"
                    >
                      <div className="w-4 h-4 rounded-full bg-indigo-500 flex items-center justify-center text-[9px] text-white font-bold">
                        {c.username[0].toUpperCase()}
                      </div>
                      {c.username}
                      <button
                        onClick={e => toggleRole(c.u_id, e)}
                        className={`px-1.5 py-px rounded-full text-[10px] font-semibold border-none cursor-pointer
                          ${getRole(c.u_id) === 'admin' ? 'bg-amber-400/20 text-amber-400' : 'bg-white/[0.08] text-white/40'}`}
                      >
                        {getRole(c.u_id) === 'admin' ? '★ admin' : 'member'}
                      </button>
                      <button
                        onClick={() => toggleMember(c.u_id)}
                        className="bg-transparent border-none cursor-pointer p-0 text-indigo-300/50 flex"
                      >
                        <svg width={12} height={12} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Search */}
              <div className="flex items-center gap-2 bg-white/5 border border-white/[0.08] rounded-xl px-3 py-2">
                <svg width={14} height={14} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} className="text-white/25 shrink-0">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
                </svg>
                <input
                  value={memberSearch}
                  onChange={e => setMemberSearch(e.target.value)}
                  placeholder="Search people…"
                  className="flex-1 bg-transparent border-none outline-none text-xs text-white/70 caret-indigo-400"
                />
              </div>

              <p className="text-[10px] font-semibold uppercase tracking-widest text-white/20 m-0">
                {members.length} selected · {filtered.length} people
              </p>

              {/* List */}
              <div className="flex flex-col gap-0.5">
                {filtered.length === 0 && (
                  <p className="text-xs text-white/25 text-center py-6">No people found</p>
                )}
                {filtered.map((c) => {
                  const sel = isSel(c.u_id)
                  const role = getRole(c.u_id)
                  return (
                    <button
                      key={c.u_id}
                      onClick={() => toggleMember(c.u_id)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border-none cursor-pointer text-left w-full
                        ${sel ? 'bg-indigo-500/[0.12]' : 'bg-transparent'}`}
                    >
                      <div className="relative shrink-0">
                        {c.profile_picture
                          ? <img src={c.profile_picture} referrerPolicy="no-referrer" alt="" className="w-9 h-9 rounded-full object-cover" />
                          : <div className="w-9 h-9 rounded-full bg-indigo-500 flex items-center justify-center text-[13px] font-semibold text-white">
                              {c.username[0].toUpperCase()}
                            </div>
                        }
                        {c.status === 'online' && (
                          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#1e2128]" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-[13px] font-medium m-0 truncate ${sel ? 'text-indigo-300' : 'text-white/75'}`}>
                          {c.username}
                        </p>
                        <p className="text-[11px] text-white/28 m-0 truncate">{c.email}</p>
                      </div>
                      {sel && (
                        <button
                          onClick={e => toggleRole(c.u_id, e)}
                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border-none cursor-pointer shrink-0
                            ${role === 'admin' ? 'bg-amber-400/15 text-amber-400' : 'bg-white/[0.07] text-white/40'}`}
                        >
                          {role === 'admin' ? '★ Admin' : 'Member'}
                        </button>
                      )}
                      <div className={`w-5 h-5 rounded-full shrink-0 flex items-center justify-center
                        ${sel ? 'bg-indigo-500 border-2 border-indigo-500' : 'bg-transparent border-2 border-white/20'}`}
                      >
                        {sel && (
                          <svg width={10} height={10} fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l4 4 9-9" />
                          </svg>
                        )}
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* STEP 2 — Review */}
          {step === 2 && (
            <div className="flex flex-col gap-5">
              {
                error && (
                  <div>
                    <h1 className='text-center text-sm text-red-400'>{error}</h1>
                  </div>
                )
              }
              {/* Preview card */}
              <div className="flex flex-col items-center gap-3 px-4 py-5 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
                <div className="w-16 h-16 rounded-2xl overflow-hidden bg-indigo-500/20 flex items-center justify-center">
                  {imagePreview
                    ? <img src={imagePreview} alt="" className="w-full h-full object-cover" />
                    : <svg width={28} height={28} fill="none" viewBox="0 0 24 24" stroke="#818cf8" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
                      </svg>
                  }
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-white/90 m-0">{name}</p>
                  {description && (
                    <p className="text-xs text-white/40 mt-1 m-0 max-w-[240px]">{description}</p>
                  )}
                </div>
              </div>

              {/* Members list */}
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-white/25 mb-2 m-0">
                  Members · {selected.length}
                </p>
                <div className="flex flex-col gap-0.5">
                  {selected.map((c) => {
                    const role = getRole(c.u_id)
                    return (
                      <div
                        key={c.u_id}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-white/[0.03]"
                      >
                        {c.profile_picture
                          ? <img src={c.profile_picture} referrerPolicy="no-referrer" alt="" className="w-8 h-8 rounded-full object-cover shrink-0" />
                          : <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-xs font-semibold text-white shrink-0">
                              {c.username[0].toUpperCase()}
                            </div>
                        }
                        <div className="flex-1 min-w-0">
                          <p className="text-[13px] font-medium text-white/75 m-0 truncate">{c.username}</p>
                          <p className="text-[11px] text-white/28 m-0">{c.email}</p>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold
                          ${role === 'admin' ? 'bg-amber-400/15 text-amber-400' : 'bg-white/[0.07] text-white/35'}`}
                        >
                          {role === 'admin' ? '★ Admin' : 'Member'}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-3.5 border-t border-white/[0.06] shrink-0">
          <button
            onClick={() => step === 0 ? onClose() : setStep(s => s - 1)}
            className="h-9 px-4 rounded-[10px] bg-white/[0.06] border-none text-white/60 cursor-pointer text-[13px] font-medium flex items-center gap-1.5"
          >
            {step === 0
              ? 'Cancel'
              : <>
                  <svg width={14} height={14} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                  </svg>
                  Back
                </>
            }
          </button>
          <button
            onClick={handleNext}
            disabled={!canNext || isCreating}
            className={`h-9 px-5 rounded-[10px] border-none text-[13px] font-semibold flex items-center gap-1.5 transition-all
              ${canNext && !isCreating
                ? 'bg-indigo-500 text-white cursor-pointer shadow-[0_4px_12px_rgba(99,102,241,0.35)]'
                : 'bg-indigo-500/20 text-white/30 cursor-not-allowed'
              }`}
          >
            {isCreating
              ? <>
                  <div className="w-3.5 h-3.5 rounded-full border-2 border-white/30 border-t-transparent animate-spin" />
                  Creating…
                </>
              : step < STEPS.length - 1
                ? <>
                    Next
                    <svg width={14} height={14} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </>
                : <>Create Group</>
            }
          </button>
        </div>
      </div>
    </div>
  )
}