import { createApi} from "@reduxjs/toolkit/query/react";
import { baseQueryWithReAuth } from "./baseQuery";
export interface ResponseType {
    success?:boolean,
    statusCode?:number
    message:string | string[]
    data?: DataProps;
    user?:{username:string,email:string}
}
interface RegisterRequestType{
    username:string;
    email:string;
    password:string;
}
interface DataProps {
    statsCode?:number,
    message?:string[] | string
}
export const authApi = createApi({
    reducerPath:"auth",
    baseQuery:baseQueryWithReAuth,
    endpoints:(builder)=>({
        register:builder.mutation<ResponseType,RegisterRequestType>({
            query:(data)=>({
                url:"user/register",
                body:data,
                method:"POST"
            })
        }),
        verifyOtp:builder.mutation<ResponseType,{email:string,otp:number}>({
            query:({email,otp})=>({
               url:"user/verify-otp",
               method:"POST",
               params:{
                email,
                otp
               }
            })
        }),
        login:builder.mutation<ResponseType,{email:string,password:string}>({
            query:(data)=>({
                url:"auth/login",
                method:"POST",
                body:data,
            })
        }),
        logout:builder.mutation({
            query:()=>({
               url:"/auth/logout",
               method:"POST"
            })
        })
        })
})
export const { useRegisterMutation ,useVerifyOtpMutation , useLoginMutation , useLogoutMutation} = authApi