import React from 'react'
import ChatPage from '../../../components/chat/directChat'
import { SocketProvider } from '@/src/context/socketProvider'
const page = () => {
  return (
    <SocketProvider namespace="chat">
      <ChatPage/>
    </SocketProvider>
  )
}

export default page