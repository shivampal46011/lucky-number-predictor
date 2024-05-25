"use client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { LucideLoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import useSWR from "swr";

interface PromptResponse {
  prompt: string;
}

const fetchPrompt = async (url: string): Promise<PromptResponse | null> => {
  try {
    const res = await fetch(url, {
      method: "GET",
      next:{
        revalidate: 0
      }
    });
    if (res.ok) {
      const data = await res.json();
      return data;
    }
  } catch (error) {
    return {
      prompt: "No prompt found",
    };
  }
  return null;
};

const PromptPage = () => {
  const { data, error, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/prompt`,
    fetchPrompt
  );

  const [value, setValue] = useState(data?.prompt || "");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setValue(data?.prompt || "");
  }, [data])

  const updatePrompt = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/prompt", {
        method: "POST",
        body: JSON.stringify({
          prompt: value,
        }),
      });
      if (res.ok) {
        toast.success("Successfully updated prompt");
        const data = await res.json()
        setValue(data.prompt);
      }
    } catch (error) {
    } finally {
      setLoading(false);
      mutate()

    }
  };

  return (
    <div className="w-full flex flex-col gap-4">
      <div className="col-span-4 flex justify-between items-center">
        <div>
          <h1 className="font-bold text-3xl">Prompt</h1>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Current prompt</CardTitle>
          <CardDescription>{data?.prompt}</CardDescription>
        </CardHeader>
      </Card>
      <Label
        htmlFor="prompt-page-input"
        className="flex flex-col gap-2 font-bold text-xl"
      >
        Edit
        <Textarea
          id="prompt-page-input"
          className=""
          placeholder="Type you're prompt here"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        ></Textarea>
      </Label>
      <p></p>
      <Button className="w-fit" variant={"outline"} onClick={updatePrompt}>
        Save{" "}
        {loading && (
          <LucideLoaderCircle className="animate-spin ml-2" size={16} />
        )}
      </Button>
    </div>
  );
};

export default PromptPage;
