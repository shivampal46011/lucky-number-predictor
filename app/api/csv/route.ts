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

    const searchParams = new URL(req.url).searchParams;
    const page = parseInt(searchParams.get("page") || "1", 10);
    const itemsPerPage = parseInt(searchParams.get("items") || "5", 10);

    const pyinstanceResult = await new Promise((resolve, reject) => {
      const pyinstance = new PythonShell(
        path.join(cwd(), "python", "extract.py")
      );
      pyinstance.on("message", function (message) {
        console.log(message);
        resolve(message);
      });
      pyinstance.end((err) => reject(err));
    });

    const data = JSON.parse(pyinstanceResult as string);
    const totalItems = data.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const startIndex = (page - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedData = data.slice(startIndex, endIndex);

    return NextResponse.json({
      results: paginatedData,
      totalPages,
      totalItems,
    });
  } catch (error) {
    console.log(error);
    return NextResponse.json(
      {
        message: "Internal Server Error",
      },
      { status: 500 }
    );
  }
};