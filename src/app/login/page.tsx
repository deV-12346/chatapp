"use client";
import { useLoginMutation } from "@/src/services/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import z from "zod";
import { ErrorInterface } from "../register/page";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/src/store";
import { addUser } from "@/src/store/slices/userSlice";
import { API_URL } from "@/src/libs/config";
import Image from "next/image";
const loginSchema = z.object({
  email: z.string().email("Invalid Email"),
  password: z
    .string()
    .min(6, "Password must be of 6 characters")
    .max(10, "Password should not more than 10 characters"),
});
const Page = () => {
  const dispatch: AppDispatch = useDispatch();
  const {
    register,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });
  useEffect(() => {
    if (error) setError("");
  }, [watch("email"), watch("password")]);
  const [loginApi, { isSuccess, isLoading, data, isError }] =
    useLoginMutation();
  const [error, setError] = useState("");
  const router = useRouter();
  const onSubmit = async (data: z.infer<typeof loginSchema>) => {
    try {
      const res = await loginApi(data);
      console.log("response........", res);
      router.push("/");
    } catch (error) {
      console.log("error we are getting ",error)
      const err = error as ErrorInterface;
      const errMsg = Array.isArray(err.data?.message)
        ? err.data.message[0]
        : err.data?.message;
         setError(errMsg || "Something went wrong");
    }
  };
  console.log(data);
  useEffect(() => {
    if (isSuccess) {
      dispatch(addUser(data?.user));
    }
  }, [isSuccess]);
  const user = useSelector((state: RootState) => state.userSlice);
  console.log("user", user);
  const handleGoogleLogin = () =>{
    window.location.href=`${API_URL}/v1/auth/google/auth`
  }
  return (
    <div className="flex justify-center items-center w-full h-screen bg-white">
      <div
        className="w-full max-w-sm sm:max-w-md rounded-2xl px-4 py-6 gap-4 flex flex-col items-center justify-center
      border border-gray-300 shadow-sm shadow-indigo-400"
      >
        <h1 className="text-center font-semibold text-medium">Login</h1>
        {isError && <p className="text-md text-red-500"> {error}</p>}
        {isSuccess && (
          <div className="flex gap-2 justify-center items-center">
            <CheckCircle2 className="text-green-500" />
            <p className="text-md text-green-500">{data?.message}</p>
          </div>
        )}
        <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-2">
          <input
            type="text"
            placeholder="Email"
            className="input"
            {...register("email")}
          />
          {errors.email && (
            <p className="text-md text-red-500">{errors.email.message}</p>
          )}
          <input
            type="password"
            placeholder="Password"
            className="input"
            {...register("password")}
          />
          {errors.password && (
            <p className="text-md text-red-500">{errors.password.message}</p>
          )}
          <button
            type="submit"
            className="btn w-full flex justify-center items-center"
            disabled={isLoading}
          >
            {isLoading ? (
              <p className="flex gap-2">
                <Loader2 className="animate-spin" />
                <span>Please Wait</span>
              </p>
            ) : (
              "Login"
            )}
          </button>
          <button type="button"
           className="btn w-full flex justify-center items-center py-2 " onClick={handleGoogleLogin}>
            <Image src="/google-icon-logo-svgrepo-com.svg" alt="google-img" width={40} height={28} className="h-7 w-10"/>
            <h1 className="font-medium">Login With Google</h1>
          </button>
        </form>
      </div>
    </div>
  );
};

export default Page;
