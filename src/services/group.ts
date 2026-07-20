import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReAuth } from "./baseQuery";
export interface ResponseInterface{
    success: boolean,
    message: string[] | string
    statusCode: number
}

export const groupApi = createApi({
    reducerPath:"group",
    baseQuery:baseQueryWithReAuth,
    tagTypes:["refetch"],
    endpoints:(builder)=>({
        createGroup:builder.mutation<ResponseInterface,FormData>({
            query:(data)=>({
             url:"group/create-group",
             method:"POST",
             body:data
            }),
            invalidatesTags:['refetch']
        }),
        getAllGroups:builder.query({
            query:()=>({
              url:"group/all" 
            }),
            providesTags:['refetch']
        }),
    })
})
export const  {useCreateGroupMutation,useGetAllGroupsQuery} = groupApi