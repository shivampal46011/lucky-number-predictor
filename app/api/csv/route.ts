import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { PythonShell } from "python-shell";
import { cwd } from "process";
import path from "path";

export const GET = async (req: NextRequest) => {
  try {
    const session = await getServerSession();
    const user = await prisma.user.findFirst({
      where: {
        username: session?.user.username!,
      },
    });

    if (!user) {
      return NextResponse.redirect(`${process.env.NEXTAUTH_URL}/auth/signin`);
    }

    const pyinstanceResult = await new Promise((resolve, reject) => {
      const pyinstance = new PythonShell(
        path.join(cwd(), "python", "extract.py")
      );
      pyinstance.on("message", function (message) {
        console.log(message)
        resolve(message);
      });

      pyinstance.end((err) => reject(err));
    });

    return NextResponse.json(JSON.parse(pyinstanceResult as string));
  } catch (error) {
    console.log(error)
    return NextResponse.json(
      { message: "Internal Server Error" },
      {
        status: 500,
      }
    );
  }
};
