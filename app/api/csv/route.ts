import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { PythonShell } from "python-shell";
import { cwd } from "process";
import path from "path";
import { authOptions } from "@/lib/authoptions";


interface InputDataItem {
  threeBall: string;
  date: string;
  game: string;
  fourBall: string
}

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
        path.join(cwd(), "python", "extract.py")
      );
      pyinstance.on("message", function (message) {
        console.log(message);
        resolve(message);
      });
      pyinstance.end((err) => reject(err));
    });

    const data: InputDataItem[] = JSON.parse(pyinstanceResult as string);
    let totalItems = data.length;
    let totalPages = Math.ceil(totalItems / itemsPerPage);
    const startIndex = (page - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedData = data.slice(startIndex, endIndex);

    let filteredData = paginatedData;

    if (search && search !== "") {
      filteredData = filteredData.filter((item) => {
        return (
          item?.game.toString().includes(search) ||
          item?.date.includes(search) ||
          item?.threeBall.includes(search) ||
          item?.fourBall.includes(search)
        );
      });

      totalItems = filteredData.length;
      totalPages = Math.ceil(totalItems / itemsPerPage);
    }

    console.log(filteredData)

    return NextResponse.json({
      results: filteredData,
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
