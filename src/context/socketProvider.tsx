"use client"
import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react"
import { useDispatch, useSelector } from "react-redux"
import { RootState } from "@/src/store"
import { setUnreadCount } from "@/src/store/slices/chatSlice"
import {
  setPendingNotifications,
} from "../store/slices/notification.slice"
import { updateUnreadCount } from "../store/slices/groupSlice"
import { Socket } from "socket.io-client";
import { GetSocket } from "../libs/socket"

interface SocketInterfaceType{
    socket:null | Socket,
    isConnected:Record<string,boolean>
}
const SocketContext =createContext<SocketInterfaceType>({
    socket:null,
    isConnected:{}
}) 
export const SocketProvider = ({namespace,children}:{namespace:string,children:React.ReactNode})=>{
      const dispatch = useDispatch()
      const currentUser = useSelector((state: RootState) =>state.userSlice.user)
      const [connected, setConnected] = useState<Record<string, boolean>>({})
      const [socket, setSocket] = useState<Socket | null>(null)
      useEffect(() => {
        if (!currentUser?.u_id) return
          const socketInstance = GetSocket(namespace,currentUser.u_id)
          if (!socketInstance) return

          const handleConnect = () => {
          console.log(`${namespace} connected`)
          setSocket(socketInstance)
          setConnected((prev) => ({ ...prev, [namespace]: true }))
          }

          const handleDisconnect = () => {
          console.log(`${namespace} disconnected`)
          setSocket(null)
          setConnected((prev) => ({ ...prev, [namespace]: false }))
          }     
          socketInstance.on("connect",handleConnect)
          socketInstance.on("disconnect",handleDisconnect)
          socketInstance.on("connect_error",(err)=>{
            console.log("error",err)
          })
          if (socketInstance.connected) {
          setSocket(socketInstance)
          setConnected((prev) => ({ ...prev, [namespace]: true }))
          }
          // notification namespace
          if (namespace === "notification") {
            socketInstance.on("pending-notification",(data) => {
                console.log("pending-notification")
                 dispatch(setPendingNotifications(data))
              }
            )
          }
         //group namespace
         if(namespace === 'group'){
              socketInstance.on('unread-count',(data:{conversation_id:number,user_id:number,count:number})=>{
              dispatch(updateUnreadCount(data))
            })
         }
          // chat namespace
          if (namespace === "chat") {
                socketInstance.on("unread-count",(data) => {
                  dispatch(
                  setUnreadCount({
                    userId: data.senderId,
                    unread_count:
                      data.unread_count,
                  })
                )
              }
            )
          }
        return () => {
           socketInstance.off("connect", handleConnect)
           socketInstance.off("disconnect", handleDisconnect)
           socketInstance.off("pending-notification")
           socketInstance.off("unread-count")
        }
       }, [currentUser?.u_id,namespace])
      return(
      <SocketContext value={{socket,isConnected:connected}}>
        {children}
      </SocketContext>
      )
}
export const useSocket = () => useContext(SocketContext)