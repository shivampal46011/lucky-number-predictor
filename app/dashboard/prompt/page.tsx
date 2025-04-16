"use client";
import GameSelector from "@/app/components/GameSelector";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { LucideLoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import useSWR from "swr";
import { useSearchParams } from "next/navigation";

interface PromptResponse {
  prompt: string;
  game: string;
}

const fetchPrompt = async (url: string): Promise<PromptResponse | null> => {
  try {
    const res = await fetch(url, {
      method: "GET",
      next: {
        revalidate: 0,
      },
    });
    if (res.ok) {
      const data = await res.json();
      return data;
    }
  } catch (error) {
    return {
      prompt: "No prompt found",
      game: ""
    };
  }
  return null;
};

const PromptPage = () => {
  // Get the current game from the query parameters; default to "lucky_prophet"
  const searchParams = useSearchParams();
  const currentGame = searchParams.get("game") || "lucky_prophet";

  // Include the game parameter when fetching the prompt
  const { data, error, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/prompt?game=${currentGame}`,
    fetchPrompt
  );

  const [value, setValue] = useState(data?.prompt || "");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setValue(data?.prompt || "");
  }, [data]);

  const updatePrompt = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/prompt?game=${currentGame}`, {
        method: "POST",
        body: JSON.stringify({
          prompt: value,
          game: currentGame
        }),
      });
      if (res.ok) {
        toast.success("Successfully updated prompt");
        const data = await res.json();
        setValue(data.prompt);
      }
    } catch (error) {
      // Optionally handle errors here
    } finally {
      setLoading(false);
      mutate();
    }
  };

  return (
    <div className="w-full flex flex-col gap-4">
      <div className="col-span-4 flex justify-between">
        <div className="flex items-between w-full">
          <div className="font-bold text-3xl justify-between mr-12">Prompt</div>
          <GameSelector/>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Current prompt for {currentGame.replace("_", " ")}</CardTitle>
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
          placeholder="Type your prompt here"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        ></Textarea>
      </Label>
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
