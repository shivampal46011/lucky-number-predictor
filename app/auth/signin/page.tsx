"use client";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { signIn } from "next-auth/react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Inter } from "next/font/google";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LucideLoaderCircle } from "lucide-react";
import { toast } from "sonner";

const InterFont = Inter({ weight: ['700'], subsets: ['latin'] })

const formSchema = z.object({
  username: z.string(),
  password: z.string(),
});

const SigninPage = () => {

  const [loading, setLoading] = useState(false)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  });

  const router = useRouter()

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    try {
      setLoading(true)
      const res = await signIn("credentials", {
        ...data,
        redirect: false
      });
      if(res?.ok) {
        router.push("/dashboard")
      } else if (res?.status === 401) {
        toast('Invalid username or password')
        form.setError('username', { message: 'Invalid username' })
        form.setError('password', { message: 'Invalid password' })
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false)
    }
  };

  return (
    <div className="grid grid-cols-3 h-100vh">
      <div className="col-span-1 bg-[#1A7B2D] h-[100vh]"></div>
      <div className="col-span-2 bg-[#001a00] flex flex-col items-center">
        <div className="w-1/3 h-1/3 grid place-items-center">
          {" "}
          <img
            className=""
            src="/static/wlls-logo.svg"
            alt="Error loading wlls logo"
            width={126}
            height={111}
          />
        </div>
        <div className="text-right w-1/3 mb-8">
          <h1 className="font-bold text-xl text-white ">Login</h1>
          <p className="text-[#9EA9A1]">Please login to see more details</p>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="w-1/3 flex flex-col gap-6">
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-white">Username</FormLabel>
                  <FormControl>
                    <Input placeholder="shadcn" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-white">Password</FormLabel>
                  <FormControl>
                    <Input placeholder="******" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button className={`bg-[#72D986] w-full text-[#3E3535] font-bold ${InterFont.className}`} disabled={loading}>{
              loading && (
                <LucideLoaderCircle size={20} className="animate-spin mr-3"/>
              )
            }SUBMIT</Button>
          </form>
        </Form>
      </div>
      <img
        className="absolute bottom-1/2 translate-y-1/2 left-1/3 -translate-x-1/2"
        src="/static/Floating-Female.svg"
        alt="Floating Female"
        width={453}
        height={597}
      />
    </div>
  );
};

export default SigninPage;
