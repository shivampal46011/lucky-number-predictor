import { NextRequest, NextResponse } from "next/server";
import { PythonShell } from "python-shell";
import { cwd } from "process";
import path from "path";
import { getServerSession } from "next-auth";
import prisma from '@/lib/prisma'
import { authOptions } from "@/lib/authoptions";

interface InputDataItem {
  number: string;
  wins: number;
  losses: number;
  ratio: string;
}

export const dynamic = "force-dynamic";


export const GET = async (req: NextRequest) => {
  try {

    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.redirect(`${req.nextUrl.origin}/auth/signin`);
    }

    const user = await prisma.user.findUnique({
      where: {
        email: session?.user.email!,
      },
    });

    if (!user) {
      return NextResponse.redirect(`${req.nextUrl.origin}/auth/signin`);
    }
    const searchParams = new URL(req.url).searchParams;
    const page = parseInt(searchParams.get("page") || "1", 10);
    const itemsPerPage = parseInt(searchParams.get("items") || "10", 10);
    const search = searchParams.get("search") || "";

    const pyinstanceResult = await new Promise((resolve, reject) => {
      const pyinstance = new PythonShell(
        path.join(cwd(), "python", "comparison.py")
      );
      pyinstance.on("message", function (message) {
        resolve(message);
      });
      pyinstance.end((err) => reject(err));
    });

    let data: InputDataItem[] = JSON.parse(pyinstanceResult as string);
    let totalItems = data.length;
    let totalPages = Math.ceil(totalItems / itemsPerPage);
    const startIndex = (page - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    let paginatedData = data.slice(startIndex, endIndex);

    if (search && search !== "") {
      data = data.filter((item) => {
        return (
          item.losses.toString().includes(search) ||
          item.wins.toString().includes(search) ||
          item.ratio.includes(search) ||
          item.number.toString().includes(search)
        );
      });

      totalItems = data.length;
      totalPages = Math.ceil(totalItems / itemsPerPage);
      paginatedData = data.slice(startIndex, endIndex);
    }

    return NextResponse.json({
      results: paginatedData,
      totalPages,
      totalItems,
    });
  } catch (error) {
    console.log(error);
    return NextResponse.json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
