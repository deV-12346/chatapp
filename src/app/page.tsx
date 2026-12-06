
"use client"

import React, { useEffect } from 'react'
import { useSelector } from 'react-redux'
import { RootState, store, useAppDispatch } from '../store'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useLogoutMutation } from '../services/auth'
import { AvatarDemo } from '../components/shared/Avatar'
import NotificationBell from '../components/notification/notificationBell'
import { removeUser } from '../store/slices/userSlice'
import NotificationMain from '../components/notification/notificationMain'

const NAV_LINKS = [
  { href: '/chats',      label: 'Messages'   },
  { href: '/my-profile', label: 'My Profile' },
]

const Page = () => {
  const isUser = useSelector((state: RootState) => state.userSlice.isAuthenticated)
  const user   = useSelector((state: RootState) => state.userSlice.user)
  const dispatch = useAppDispatch()
  const router   = useRouter()

  const [logOutApi] = useLogoutMutation()

  const handleLogout = async () => {
    try {
      await logOutApi({}).unwrap()
      dispatch(removeUser())
      router.push('/login')
    } catch (error) {
      console.log(error)
    }
  }


  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">

      {/* Navbar */}
      <nav className="w-full px-6 py-4 flex items-center justify-between border-b border-gray-100 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <span className="text-lg font-bold text-indigo-600 tracking-tight">MyApp</span>
        <div className="flex items-center gap-3">
          {isUser ? (
            <>
             <NotificationMain/>
              <AvatarDemo
                profilePicture={user?.profile_picture ?? undefined}
                fName={user?.username?.[0]}
                avatarBadge={true}
              />
              <span className="text-sm text-gray-600 hidden sm:block">{user?.username}</span>
              <button onClick={handleLogout} className="btn text-sm px-3 py-1.5">
                Logout
              </button>
            </>
          ) : (
            <Link href="/login" className="btn text-sm px-3 py-1.5">
              Login
            </Link>
          )}
        </div>
      </nav>

      {/* Hero */}
      <main className="max-w-2xl mx-auto px-6 pt-16 pb-10 flex flex-col items-center text-center gap-4">
        {isUser ? (
          <>
            <div className="w-20 h-20 rounded-full bg-indigo-100 flex items-center justify-center text-4xl">
              👋
            </div>
            <h1 className="text-3xl font-bold text-gray-800">
              Hey, <span className="text-indigo-500">{user?.username}</span>!
            </h1>
            <p className="text-gray-400 text-sm">What would you like to do today?</p>

            {/* Quick action cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full mt-6">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex flex-col items-center gap-2 bg-white rounded-2xl px-6 py-8 shadow-sm border border-gray-100 hover:border-indigo-300 hover:shadow-md transition-all group"
                >
                  <span className="text-sm font-semibold text-gray-700">{link.label}</span>
                </Link>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="w-20 h-20 rounded-full bg-indigo-100 flex items-center justify-center text-4xl">
              🚀
            </div>
            <h1 className="text-3xl font-bold text-gray-800">Welcome to MyApp</h1>
            <p className="text-gray-400 text-sm max-w-sm">
              Chat with friends, manage your cart, and more. Sign in to get started.
            </p>
            <div className="flex gap-3 mt-4">
              <Link href="/login"    className="btn px-6 py-2">Login</Link>
              <Link href="/register" className="btn px-6 py-2 bg-indigo-500 text-white border-indigo-500 hover:bg-indigo-600">
                Register
              </Link>
            </div>
          </>
        )}
      </main>

    </div>
  )
}

export default Page
