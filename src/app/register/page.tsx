"use client"
import { useRegisterMutation } from '@/src/services/auth'
import { zodResolver } from '@hookform/resolvers/zod'
import { CheckCircle2, Loader, Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'

import React, { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import {z} from "zod"
export interface ErrorInterface{
  status?:number,
  data?: {
    error?: string,
    message: string[] | string;
    statusCode : number
  }
}
const signInSchema = z.object({
    username:z.string().min(6,"username must be of 6 characters").max(10,"Username should not be more than 10 characters"),
    email:z.string().email('Enter a valid Email'),
    password:z.string().min(6,'Password must be of 6 characters')
    .max(10,'Password must not be more than 10 characters')
})
const Page = () => {
  const [registerApi,{data,isLoading,isSuccess}] = useRegisterMutation()
  const [error,setError] = useState("")
  const router = useRouter()
    const {register,watch,formState: {errors},handleSubmit,reset} = useForm<z.infer<typeof signInSchema>>({
        resolver: zodResolver(signInSchema),
        defaultValues:{
            username:"",
            email:"",
            password: ""
        }
    })
    useEffect(() => {
     if (error) setError('')
     }, [watch('username'), watch('email'), watch('password')])
    const onSubmit = async(data:z.infer<typeof signInSchema>) =>{
      console.log(data)
        try {
          const res = await registerApi({
            email:data.email,
            username:data.username,
            password:data.password
          }).unwrap()
          console.log("response",res)
          reset()
          setTimeout(()=>{
           router.push(`/register/verify-email/${data.email}`)
          },3000)

        } catch (error) {
           const err = error as ErrorInterface
           console.log("err .....",err)
            const errMsg = Array.isArray(err?.data?.message) ? err?.data?.message[0] : err?.data?.message
            setError(errMsg ||  "Something went wrong")
        }
    }
  return (
    <div className='w-full h-screen bg-gray-100 flex justify-center items-center'>
    <div className='w-full max-w-md rounded-xl px-4 py-6 space-y-2 flex flex-col items-center justify-center
     border-2 border-gray-300'>
      <h1 className='text-center font-semibold text-medium'>Register</h1>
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
      <form onSubmit={handleSubmit(onSubmit)} className='w-full space-y-4 '>
        <input type="text" placeholder='Username' {...register('username')}
        className='input'/>
        {
          errors.username?.message && (
            <p className='text-md text-red-500'>{errors.username?.message}</p>
          )
        }
        <input type="text" placeholder='Email' {...register('email')}
        className='input'/>
        {
          errors.email?.message && (
            <p className='text-md text-red-500'>{errors.email?.message}</p>
          )
        }
        <input type="text" placeholder='Password' {...register('password')}
        className='input'/>
        {
          errors.password?.message && (
            <p className='text-md text-red-500'>{errors.password?.message}</p>
          )
        }
        <div className='flex gap-2'>
           <button className='btn' type='submit'>{isLoading ? <Loader2 className='animate-spin'/>: "Register"}</button>
           <button className='btn'onClick={()=>reset()}>Reset</button>
        </div>
      </form>
    </div>
    </div>
  )
}

export default Page