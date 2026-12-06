import { io,Socket } from "socket.io-client"
import { API_URL } from "./config"
const socket:Record<string,Socket>= {}
export const GetSocket = (namespace:string,user_id:number)=>{
    if(!socket[namespace]){
    socket[namespace] = io(`${API_URL}/${namespace}`,{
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