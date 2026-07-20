import { SocketProvider } from '@/src/context/socketProvider'
import React from 'react'
import NotificationBell from './notificationBell'

const NotificationMain = () => {
  return (
    <SocketProvider namespace='notification'>
    <NotificationBell/>
    </SocketProvider>
  )
}

export default NotificationMain