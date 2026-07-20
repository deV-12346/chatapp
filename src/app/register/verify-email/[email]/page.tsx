"use client"
import { useVerifyOtpMutation } from'@/src/services/auth'
import { zodResolver } from '@hookform/resolvers/zod'
import { CheckCircle2, Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import React, { use, useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import {z} from 'zod'
import { ErrorInterface } from '../../page'
interface ParamaType {
   params: Promise<{email:string}>
}
const verifySchema = z.object({
  otp:z.string().length(4,'OTP must be of 4 digits')
})
const Page = ({params}:ParamaType) => {
    const [verifyOtpApi,{data,isLoading,isSuccess}] = useVerifyOtpMutation()
    const {email }=  use(params)
    const decodedEmail = decodeURIComponent(email)
    console.log("email",email)
    const [error,setError] = useState('')
    const router = useRouter()
    const {register,handleSubmit,formState: {errors},watch} = useForm<z.infer<typeof verifySchema>>({
      resolver:zodResolver(verifySchema),
      defaultValues:{
        otp:''
      }
    })
    const onSubmit = async(data:z.infer<typeof verifySchema>) =>{
      try {
        const res = await verifyOtpApi({email:decodedEmail,otp:Number(data.otp)}).unwrap()
        console.log("res",res)
        setTimeout(()=>{
          router.push("/")
        },3000)
      } catch (error) {
        const err = error as ErrorInterface
        const errMessage = (Array.isArray(err?.data?.message) ? err?.data?.message[0] : err?.data?.message)
        setError(errMessage || "Something went wrong")
      }
    }
    useEffect(()=>{
       if(error) setError('')
    },[watch('otp')])
  return (
       <div className='w-full h-screen flex justify-center items-center bg-white '>
        <div className='w-full max-w-md rounded-xl border-2 border-gray-300 px-4 py-4 space-y-2 flex flex-col justify-center items-center'>
            <h1 className='text-center font-semibold text-medium'>Verify Account</h1>
            {
            error && (
             <p className='text-md text-red-500'> {error}</p>
            )
            }
          {
           isSuccess && (
           <div className='flex gap-2 justify-center items-center'>
              <CheckCircle2 className='text-green-500'/> 
              <p className='text-md text-green-500'>{data?.message}</p>
           </div>
          )
          }
          <form onSubmit={handleSubmit(onSubmit)} className='space-y-2 w-full'>
            <input type='text' placeholder='Enter OTP' {...register('otp')} className='input'/>
            {
              errors.otp && (
                <p className='text-red-400 text-md'>{errors.otp.message}</p>
              )
            }
            <button className='btn' type='submit' disabled={isLoading}>{isLoading ? <Loader2 className='animate-spin'/>  : 'Verify otp' } </button>
          </form>
        </div>
      </div> 
  )
}

export default Page