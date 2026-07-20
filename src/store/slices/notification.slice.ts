// store/slices/notificationSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface Notification {
  from_user_id:number,
  profile_picture:string,
  receiver:string
  sender:string
  total:string
  conversationid:number
}

interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  allMessage:number;
}

const initialState: NotificationState = {
  notifications: [],
  unreadCount: 0,
  allMessage:0
};
const allSum = (notification:Notification[])=>{
  return notification.reduce((acc,n)=>Number(n.total) + acc,0)
}
const notificationSlice = createSlice({
  name: "notification",
  initialState,
  reducers: {
    setPendingNotifications(state, action: PayloadAction<Notification[]>) {
      state.notifications = action.payload;
      state.unreadCount = action.payload.length;
      state.allMessage = allSum(action.payload)
    },

    addNotification(state, action: PayloadAction<Notification>) {
      state.notifications.unshift(action.payload);
      state.unreadCount += 1;
    },

    // markNotificationsRead(state, action: PayloadAction<number>) {
    //   state.notifications = state.notifications.map((n) =>
    //     n.conversation_id === action.payload ? { ...n, is_read: true } : n
    //   );
    //   state.unreadCount = state.notifications.filter((n) => !n.is_read).length;
    // },

    clearNotifications(state) {
      state.notifications = [];
      state.unreadCount = 0;
    },
  },
});

export const {
  setPendingNotifications,
  addNotification,
  clearNotifications,
} = notificationSlice.actions;

export default notificationSlice.reducer;