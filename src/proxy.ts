import { NextRequest, NextResponse } from "next/server";

export function proxy(request:NextRequest){
      //  const token = request.cookies.get('accessToken')?.value
      //  const incomingRoute = request.nextUrl.pathname
      //  const proetcedRoute = ['/my-profile','/']
      //  if(proetcedRoute.includes(incomingRoute) && !token){
      //    return NextResponse.redirect(new URL('/login',request.url))
      //  }
      // //  const publicRoute = ['/login','/register']
      // //  if(publicRoute.includes(incomingRoute) && token){
      // //     return NextResponse.redirect(new URL('/',request.url))
      // //  }
      //  return NextResponse.next()
}
export const config = {
    // matcher:["/",'/my-profile','/register','/login','/register/verify-email']
}