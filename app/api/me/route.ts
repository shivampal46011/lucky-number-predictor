import prisma from "@/lib/prisma";
import { getSession } from "next-auth/react";
import { NextRequest, NextResponse } from "next/server";

export const GET = async (req: NextRequest) => {
  try {
    const session = await getSession();
    console.log(session)

    // if(!session) {
    //     return NextResponse.redirect(`${req.nextUrl.origin}/auth/signin`)
    // }

    const data = await prisma.user.findUnique({
      where: {
        id: session?.user.id,
      },
    });

    return NextResponse.json(data);
  } catch (error) {
    console.log(error);
    return NextResponse.json(
      {
        message: "Internal Server Error",
      },
      {
        status: 500,
      }
    );
  }
};
