import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReAuth } from "./baseQuery";
interface commonResponse<T> {
    success:boolean,
    message: string
    data:T
}   
interface User{
    user:userInterface
}
interface userInterface {
    u_id?:number | null
    username: string;
    email: string;
    isVerified: boolean,
    created_at:string,
    updated_at: string;
    profile_picture?: string
}

export const userApi = createApi({
    reducerPath:"userApi",
    tagTypes:['My-Profile'],
    baseQuery:baseQueryWithReAuth,
    endpoints:(builder)=>({
        getMyProfile:builder.query<commonResponse<User>,void>({
            query:()=>({
               url:"/user/my-profile"
            }),
            providesTags:['My-Profile']
        }),
        uploadProfile:builder.mutation<commonResponse<string>,FormData>({
           query:(data)=>({
              url:"/user/upload-profile-picture",
              method:"POST",
              body:data
           }),
           invalidatesTags:['My-Profile']
        }),
        getAllUsers:builder.query({
            query:()=>({
                url:"/user/all"
            })
        }),
        uploadMedia:builder.mutation<commonResponse<{secure_url:string ,publuc_id:string,type:string}[]>,FormData>({
            query:(data)=>({
              url:"/user/upload-media",
              method:"POST",
              body:data
            })
        })
    })
})
export const { 
    useGetMyProfileQuery,
    useLazyGetMyProfileQuery,
    useGetAllUsersQuery ,
    useLazyGetAllUsersQuery,
    useUploadProfileMutation,
    useUploadMediaMutation
} = userApi