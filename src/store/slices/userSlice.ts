import { createSlice } from "@reduxjs/toolkit";
interface User {
    u_id:number
    username:string;
    email:string;
    isVerified: boolean,
    created_at: string,
    updated_at: string,
    profile_picture: string | null
}
interface initialStateProps {
    user: User | null,
    isAuthenticated:boolean
}
const initialState:initialStateProps = {
    user: null,
    isAuthenticated: false
}
export const userSlice = createSlice({
    name:"userSlice",
    initialState,
    reducers:{
      addUser:(state,action)=>{
        state.user = action.payload;
        state.isAuthenticated = true
      },
      removeUser:(state)=>{
        state.user = null;
        state.isAuthenticated = false
      }
    }
})
export default userSlice.reducer
export const { addUser,removeUser} = userSlice.actions