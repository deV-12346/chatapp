"use client"
import React, { useEffect } from 'react'
import { useGetMyProfileQuery } from '../../services/user'
import { useDispatch, useSelector } from 'react-redux'
import { addUser } from '../../store/slices/userSlice'
import { RootState } from '../../store/index'
import { usePathname } from 'next/navigation'

const AuthLoader = ({ children }: { children: React.ReactNode }) => {
    const user = useSelector((state: RootState) => state.userSlice.user)
    const pathname = usePathname()

    const isPublicRoute = ['/login', '/register'].includes(pathname)

    const { data: MyData, isLoading } = useGetMyProfileQuery(
        undefined,
        { skip: !!user || isPublicRoute }  // ← skip on public routes too
    )

    const dispatch = useDispatch()

    useEffect(() => {
        if (MyData?.data?.user) {
            dispatch(addUser(MyData.data.user))
             console.log("Me chala dddd auth",MyData.data.user)
        }
    }, [MyData])

    if (isLoading) {
        return (
            <div className="h-screen w-full flex items-center justify-center">
                <div className="w-10 h-10 rounded-full border-4 border-indigo-400 border-t-transparent animate-spin" />
            </div>
        )
    }

    return <>{children}</>
}

export default AuthLoader