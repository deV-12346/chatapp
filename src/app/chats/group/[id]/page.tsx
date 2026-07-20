import React from 'react'
import GroupChatPage from '../../../../components/GroupChatPage/group'
import { SocketProvider } from '@/src/context/socketProvider'
const GroupMain = () => {
  return (
    <SocketProvider namespace="group">
        <GroupChatPage/>
    </SocketProvider>
  )
}

export default GroupMain