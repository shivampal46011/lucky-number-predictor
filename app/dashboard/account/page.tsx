"use client";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { date, z } from "zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useEffect, useState } from "react";
import { User } from "@prisma/client";
import { signOut, useSession } from "next-auth/react";
import * as loadash from "lodash";
import { LucideLoader2 } from "lucide-react";
import Loading from "./loading";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

const formSchema = z.object({
  username: z.string().min(2).max(50).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().optional(),
  confirmPassword: z.custom().optional(),
});

const AccountPage = () => {
  const [loadSkeleton, setLoadSkeleton] = useState(true);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: "",
    },
  });

  const session = useSession();
  console.log(session);

  const [isUpdated, setIsUpdated] = useState(false);
  const [initialFormValues, setInitialFormValues] =
    useState<z.infer<typeof formSchema>>();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoadSkeleton(true);
    fetch("/api/me")
      .then((res) => res.json())
      .then((res: User) => {
        form.setValue("username", res.username);
        form.setValue("phone", res.phone);
        form.setValue("email", res.email);
        setInitialFormValues({
          email: res.email,
          username: res.username,
          phone: res.phone,
          currentPassword: undefined,
          newPassword: undefined,
          confirmPassword: undefined,
        });
      })
      .catch((err) => {
        toast.error("Something went wrong. Please try again later.");
      })
      .finally(() => {
        setLoadSkeleton(false);
      });
  }, []);

  useEffect(() => {
    const updatedFormValues = form.getValues();

    // Check if the form values have been updated
    const isFormUpdated = !loadash.isEqual(
      initialFormValues,
      updatedFormValues
    );
    setIsUpdated(isFormUpdated);
  }, [form.watch()]);

  const route = useRouter();

  const updatePassword = async (data: z.infer<typeof formSchema>) => {
    try {
      if (!isUpdated) {
        toast("Form values have not been updated.");
        return;
      }

      setLoading(true);

      const res = await fetch("/api/me", {
        method: "PATCH",
        body: JSON.stringify(data),
      });

      const resData = await res.json();
      if (res.ok) {
        toast.success("Credentials updated successfully");
        setInitialFormValues(form.getValues());
        signOut().then((res) => {
          route.push("/auth/signin");
          toast.success("Pls signin again as you updated you're credentials")
        });
      } else {
        if (res.status === 404) {
          const message = resData.message[0] as z.ZodIssue;
          message.path.forEach((path) => {
            console.log(path, message.message);
            form.setError(path as keyof z.infer<typeof formSchema>, {
              message: message.message,
            });
          });
        }
      }
    } catch (error) {
      toast.error("Could not update credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (loadSkeleton) return <Loading />;

  return (
    <div className="flex flex-col gap-4">
      <div className="col-span-4 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <h1 className="font-bold text-3xl">Comparisons</h1>
          <Button
            variant={"outline"}
            className="font-bold"
            onClick={() => signOut()}
          >
            Logout
          </Button>
        </div>

        <div className="flex items-center gap-3">
          <Button
            className="font-bold bg-[#1A7B2D] text-white disabled:bg-[#1A7B2D]/70 flex items-center gap-2"
            type="submit"
            form="account-form"
            disabled={!isUpdated || loading}
          >
            {loading && <LucideLoader2 className="animate-spin " size={16} />}
            Update
          </Button>
        </div>
      </div>{" "}
      <div className="rounded-2xl bg-white w-full p-8">
        <Form {...form}>
          <form
            className="w-1/3 flex flex-col gap-4"
            id="account-form"
            onSubmit={form.handleSubmit(updatePassword)}
          >
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Username</FormLabel>
                  <FormControl>
                    <Input placeholder="admin" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input placeholder="admin@gmail.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone</FormLabel>
                  <FormControl>
                    <Input placeholder="+1 123 456 7890" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <h2 className="font-bold mt-6">Change Password</h2>
            <FormField
              control={form.control}
              name="currentPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Current Password</FormLabel>
                  <FormControl>
                    <Input placeholder="Current Password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="newPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New Password</FormLabel>
                  <FormControl>
                    <Input placeholder="New Password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirm Password</FormLabel>
                  <FormControl>
                    {/* @ts-ignore */}
                    <Input placeholder="New Password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
      </div>
    </div>
  );
};

export default AccountPage;
