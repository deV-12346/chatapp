import { fetchBaseQuery } from "@reduxjs/toolkit/query"
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from "@reduxjs/toolkit/query"
import { useDispatch } from "react-redux"
import { removeUser } from "../store/slices/userSlice"
import { Dispatch } from "@reduxjs/toolkit"
import { API_URL } from "../libs/config"

export const baseQuery = fetchBaseQuery({
    baseUrl:`${API_URL}/v1`,
    credentials:"include"
})
export const baseQueryWithReAuth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (arg,api,extraOption) =>{
     let result = await baseQuery(arg,api,extraOption)
     if(result.error && result.error.status === 401){
        const refreshResult = await baseQuery({
            url:"/auth/re-generate-token",
            method:"POST"
        },
        api,extraOption
       )
       console.log("regenerate result",refreshResult)
       if(refreshResult.data){
         result = await baseQuery(arg,api,extraOption) 
       }else{
        window.location.href = "/login"
        const logoutResult = await baseQuery({
            url:"/auth/logout",
            method:"POST"
        },
        api,extraOption
        )
        if (typeof window !== "undefined") {
                window.location.href = "/login"
        }
        api.dispatch(removeUser())
        console.log("logout ......",logoutResult)
       }
     }
     return result
}