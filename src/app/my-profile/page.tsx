"use client"
import { useGetMyProfileQuery, useUploadProfileMutation } from '@/src/services/user'
import { useDispatch, useSelector } from 'react-redux'
import { RootState } from '@/src/store/index'
import Link from 'next/link'
import React, { useEffect, useRef, useState } from 'react'
import { ErrorInterface } from '../register/page'
import { addUser } from '@/src/store/slices/userSlice'

export default function ProfilePage() {
  const { data, isLoading } = useGetMyProfileQuery()
  const dispatch = useDispatch()
  useEffect(()=>{
    dispatch(addUser(data?.data.user))
  },[data])
  const user = useSelector((state: RootState) => state.userSlice.user)
  const [uploadImageApi] = useUploadProfileMutation()
  const [preview, setPreview] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
   
  const profilePicture = data?.data?.user?.profile_picture 
  const username = user?.username ?? data?.data?.user?.username ?? ''
  const email = user?.email ?? data?.data?.user?.email ?? ''
  const isVerified = user?.isVerified ?? data?.data?.user?.isVerified ?? false

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setSelectedFile(file)
    setPreview(URL.createObjectURL(file))
  }

  const handleRemovePreview = () => {
    setPreview(null)
    setSelectedFile(null)
    if (fileRef.current) fileRef.current.value = ''
  }
  const handleSaveFile = async() =>{
    if(!selectedFile) return
    console.log("selected ",selectedFile)
    const formData = new FormData()
    formData.append('profilePicture',selectedFile)
     try {
      const res = await uploadImageApi(formData).unwrap()
      if(res.success){
          console.log(res.message)   
          setPreview(null)
          setSelectedFile(null) 
      }
     } catch (error) {
      const err = error as ErrorInterface
       const errMsg = Array.isArray(err?.data?.message) ? err?.data?.message[0] : err?.data?.message
       console.log(errMsg)
     }
  }
  if (isLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-gray-50">
        <div className="w-8 h-8 rounded-full border-4 border-indigo-400 border-t-transparent animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>

      {/* Top bar */}
      <div className="bg-white border-b border-gray-100 px-4 h-14 flex items-center gap-3 sticky top-0 z-10">
        <Link
          href="/"
          style={{
            width: 32, height: 32, borderRadius: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: '#f8fafc', border: '1px solid #e2e8f0',
            color: '#64748b', textDecoration: 'none',
          }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width={14} height={14} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <span className="text-sm font-semibold text-gray-900">My Profile</span>
      </div>

      <div className="max-w-lg mx-auto px-4 py-8 flex flex-col gap-6">

        {/* ── Profile picture card ── */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

          {/* Cover gradient */}
          <div className="h-24 w-full" style={{ background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)' }} />

          {/* Avatar + upload */}
          <div className="px-6 pb-6">
            <div className="flex items-end justify-between -mt-10 mb-4">
              {/* Avatar */}
              <div className="relative">
                <div
                  className="w-20 h-20 rounded-2xl overflow-hidden border-4 border-white shadow-md"
                  style={{ background: profilePicture ? 'transparent' : '#6366f1' }}
                >
                  {profilePicture ? (
                    <img
                      src={profilePicture}
                      alt={username}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white font-bold text-2xl">
                      {username?.[0]?.toUpperCase() ?? '?'}
                    </div>
                  )}
                </div>

                {/* Camera overlay button */}
                <button
                  onClick={() => fileRef.current?.click()}
                  className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full flex items-center justify-center shadow-md transition-colors"
                  style={{ background: '#6366f1', border: '2px solid #fff' }}
                  onMouseEnter={e => (e.currentTarget.style.background = '#4f46e5')}
                  onMouseLeave={e => (e.currentTarget.style.background = '#6366f1')}
                  title="Change photo"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width={12} height={12} fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
                  </svg>
                </button>
              </div>

              {/* Verified badge */}
              {isVerified && (
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold" style={{ background: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0' }}>
                  <svg xmlns="http://www.w3.org/2000/svg" width={12} height={12} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Verified
                </div>
              )}
            </div>

            {/* Name + email */}
            <div>
              <h2 className="text-lg font-bold text-gray-900">{username}</h2>
              <p className="text-sm text-gray-400 mt-0.5">{email}</p>
            </div>
          </div>
        </div>

        {/* ── Upload section (shown when no profile picture OR preview selected) ── */}
        {(!profilePicture || selectedFile) && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col gap-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-800">
                {selectedFile ? 'Review your photo' : 'Add a profile photo'}
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                {selectedFile ? 'Looking good! Save to update your profile.' : 'Upload a photo so people can recognize you.'}
              </p>
            </div>

            {/* Drop zone / preview */}
            {!selectedFile ? (
              <button
                onClick={() => fileRef.current?.click()}
                className="w-full flex flex-col items-center justify-center gap-3 py-8 rounded-xl transition-all"
                style={{
                  border: '2px dashed #c7d2fe',
                  background: '#fafafe',
                  cursor: 'pointer',
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = '#6366f1'; e.currentTarget.style.background = '#f5f3ff' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#c7d2fe'; e.currentTarget.style.background = '#fafafe' }}
              >
                <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: 'rgba(99,102,241,0.1)' }}>
                  <svg xmlns="http://www.w3.org/2000/svg" width={22} height={22} fill="none" viewBox="0 0 24 24" stroke="#6366f1" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                  </svg>
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-indigo-600">Click to upload</p>
                  <p className="text-xs text-gray-400 mt-0.5">PNG, JPG, WEBP up to 5MB</p>
                </div>
              </button>
            ) : (
              /* Preview */
              <div className="flex items-center gap-4 p-3 rounded-xl" style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                <img
                  src={preview!}
                  alt="Preview"
                  className="w-16 h-16 rounded-xl object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{selectedFile.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{(selectedFile.size / 1024).toFixed(0)} KB</p>
                </div>
                <button
                  onClick={handleRemovePreview}
                  style={{ width: 28, height: 28, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fee2e2', border: 'none', color: '#ef4444', cursor: 'pointer', flexShrink: 0 }}
                  title="Remove"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width={13} height={13} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            )}

            {/* Action buttons */}
            {selectedFile && (
              <div className="flex gap-2">
                <button
                  onClick={handleRemovePreview}
                  style={{ flex: 1, height: 38, borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0', color: '#64748b', fontSize: 13, fontWeight: 500, cursor: 'pointer' }}
                  onMouseEnter={e => (e.currentTarget.style.background = '#f1f5f9')}
                  onMouseLeave={e => (e.currentTarget.style.background = '#f8fafc')}
                >
                  Cancel
                </button>
                <button
                  style={{ flex: 2, height: 38, borderRadius: 10, background: '#6366f1', border: 'none', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer', boxShadow: '0 4px 12px rgba(99,102,241,0.3)' }}
                  onMouseEnter={e => (e.currentTarget.style.background = '#4f46e5')}
                  onMouseLeave={e => (e.currentTarget.style.background = '#6366f1')}
                  onClick={handleSaveFile}
                >
                  Save Photo
                </button>
              </div>
            )}

            {!selectedFile && (
              <button
                onClick={() => fileRef.current?.click()}
                style={{ width: '100%', height: 38, borderRadius: 10, background: '#6366f1', border: 'none', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer', boxShadow: '0 4px 12px rgba(99,102,241,0.3)' }}
                onMouseEnter={e => (e.currentTarget.style.background = '#4f46e5')}
                onMouseLeave={e => (e.currentTarget.style.background = '#6366f1')}
              >
                Choose Photo
              </button>
            )}
          </div>
        )}

        {/* ── Change photo (when picture already exists) ── */}
        {profilePicture && !selectedFile && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-gray-800">Profile Photo</p>
              <p className="text-xs text-gray-400 mt-0.5">Update your profile picture</p>
            </div>
            <button
              onClick={() => fileRef.current?.click()}
              style={{ height: 36, paddingInline: 16, borderRadius: 10, background: '#f5f3ff', border: '1px solid #c7d2fe', color: '#6366f1', fontSize: 13, fontWeight: 600, cursor: 'pointer', flexShrink: 0, display: 'flex', alignItems: 'center', gap: 6 }}
              onMouseEnter={e => (e.currentTarget.style.background = '#ede9fe')}
              onMouseLeave={e => (e.currentTarget.style.background = '#f5f3ff')}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width={13} height={13} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
              </svg>
              Change
            </button>
          </div>
        )}

        {/* Hidden file input */}
        <input
          ref={fileRef}
          type="file"
          accept="image/png, image/jpeg, image/webp"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>
    </div>
  )
}
