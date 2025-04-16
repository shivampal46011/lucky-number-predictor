import { authOptions } from "@/lib/authoptions";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import * as z from 'zod';

const schema = z.object({
  prompt: z.string(),
  game: z.string(),
});

export const GET = async (req: NextRequest) => {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.redirect(`${req.nextUrl.origin}/auth/signin`);
    }

    // Get the game from the query string (default: "lucky_prophet")
    const game = req.nextUrl.searchParams.get("game") || "lucky_prophet";

    const promptRecord = await prisma.prompt.findFirst({
      where: { game },
    });
    return NextResponse.json(promptRecord);
  } catch (err) {
    console.log(err);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
};

export const POST = async (req: NextRequest) => {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.redirect(`${req.nextUrl.origin}/auth/signin`);
    }
    
    const body = await req.json();
    const { prompt, game } = schema.parse(body);

    const prevPrompt = await prisma.prompt.findFirst({
      where: { game },
    });

    if (!prevPrompt) {
      await prisma.prompt.create({
        data: {
          prompt,
          game,
        },
      });
    } else {
      await prisma.prompt.update({
        where: { id: prevPrompt.id },
        data: { prompt },
      });
    }

    return NextResponse.json({
      success: true,
      result: "Successfully updated prompt",
    });
  } catch (error) {
    console.log(error);
    return NextResponse.json(
      { success: false, result: "Something went wrong" },
      { status: 500 }
    );
  }
};
