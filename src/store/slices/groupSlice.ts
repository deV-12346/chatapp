import { createSlice } from "@reduxjs/toolkit";
import { group } from "console";
import { string } from "zod";
export interface GroupInterface {
    group_id: number,
    group_name: string,
    groupimage: string,
    group_description: string;
    created_at: string,
    admin:string,
    conversation_id: number,
    last_message:string;
    last_message_time: string | null,
    unread_count:number
    members:{username:string,u_id:number,pofilepicture:string | null,unread_count: number}[]
}
export interface GMessage {
  content: string | null
  convo_id: number
  created_at: Date | string
  msg_id: number

  profile_picture: string | null
  public_id: string | null

  status: string
  type: string | null

  u_id: number

  url: string
  username: string
}
const initialState:GroupInterface[] = []
const groupSlice = createSlice({
    name:"group",
    initialState,
    reducers:{
        addGroup:(state,action)=> state = action.payload,
        updateUnreadCount:(state,action)=>{
                const res =  state.map((group)=>{
                    if(group.conversation_id === action.payload.conversation_id){
                       return {
                        ...group,
                        unread_count:action.payload.count
                       }
                    }
                    return group
                })
                return res 
        }
    }
})
export const {addGroup,updateUnreadCount} = groupSlice.actions
export default groupSlice.reducer