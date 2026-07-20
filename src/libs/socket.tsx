import { io,Socket } from "socket.io-client"
const socket:Record<string,Socket>= {}
export const GetSocket = (namespace:string,user_id:number)=>{
    if(!socket[namespace]){
    socket[namespace] = io(`http://localhost:5000/${namespace}`,{
        transports:["websocket"],
        withCredentials:true,
        query: {
              userid:user_id
        },
        reconnection: true, 
    })
    }
    return socket[namespace]
}