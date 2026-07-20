import { createSlice, current, PayloadAction } from "@reduxjs/toolkit"
export interface Contact {
  u_id: number;
  username: string;
  email: string;
  profile_picture?: string;
  status:string,
  last_seen:Date
  last_message: string,
  last_message_time:string,
  unreadCount: number,
}
interface ChatState {
  unreadCounts: Record<string, number>
}

const initialState :Contact[] = []
const chatSlice = createSlice({
  name: "chat",
  initialState,

  reducers: {
    addContact: (state, action) => {
    if (state.length === 0) return action.payload
    return action.payload.map((newContact: Contact) => {
    const existing = state.find(c => c.u_id === newContact.u_id)
    return existing ? { ...newContact, 
      last_message: existing.last_message,
      last_message_time: existing.last_message_time,
      unreadCount: existing.unreadCount,
      status: existing.status,
    } : newContact
    })
    },
    lastMessageUpdate:(state,action)=>{
       return  state.map((contact)=>
        contact.u_id === action.payload.sender_id || contact.u_id === action.payload.receiver_id 
       ? {
         ...contact,
         last_message:action.payload.last_message ?? "",
         last_message_time:action.payload.last_message_time
        } : contact )
    },
    statusUpdate:(state,action)=>{
      return  state.map((contact)=>
        contact.u_id === action.payload.user_id 
      ? 
      { ...contact, status: action.payload.status, last_seen: action.payload.status === "online" ? null : action.payload.last_seen || contact.last_seen }
      :
      contact
    )},
    setUnreadCount: (state,action) => {
      return  state.map((contact)=> contact.u_id === action.payload.userId ? {...contact ,unreadCount:action.payload.unread_count} : contact)
  
    },
    clearUnreadCount: (state,action) => {
      return state.map((contact)=> contact.u_id === action.payload ? {...contact ,unreadCount:0} : contact)
    },
  },
})

export const {
  addContact,
  lastMessageUpdate,
  statusUpdate,
  setUnreadCount,
  clearUnreadCount,
} = chatSlice.actions

export default chatSlice.reducer