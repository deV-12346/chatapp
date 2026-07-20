import { configureStore } from "@reduxjs/toolkit";
import chatReducer from "../store/slices/chatSlice"
import { authApi } from "../services/auth";
import { userApi } from "../services/user";
import user from "./slices/userSlice";
import { setupListeners } from "@reduxjs/toolkit/query";
import { useDispatch } from "react-redux";
import { groupApi } from "../services/group";
import notificationSlice from "./slices/notification.slice";
import groupReducer from "./slices/groupSlice"
export const store = configureStore({
    reducer: {
     userSlice: user,
     chatSlice: chatReducer,
     groupSlice: groupReducer,
     [authApi.reducerPath]: authApi.reducer,
     [userApi.reducerPath]: userApi.reducer,
     [groupApi.reducerPath]: groupApi.reducer,
     notification: notificationSlice
    },
    middleware:(defaultMiddleware)=> defaultMiddleware()
    .concat(authApi.middleware)
    .concat(userApi.middleware)
    .concat(groupApi.middleware)
})
setupListeners(store.dispatch);
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export const useAppDispatch = useDispatch.withTypes<AppDispatch>()













































