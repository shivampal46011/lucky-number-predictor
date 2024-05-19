import { NextRequest, NextResponse } from "next/server";
import { PythonShell } from "python-shell";
import { cwd } from "process";
import path from "path";

export const GET = async (req: NextRequest) => {
  try {
    const searchParams = new URL(req.url).searchParams;
    const page = parseInt(searchParams.get("page") || "1", 10);
    const itemsPerPage = parseInt(searchParams.get("items") || "10", 10);

    const pyinstanceResult = await new Promise((resolve, reject) => {
      const pyinstance = new PythonShell(
        path.join(cwd(), "python", "comparison.py")
      );
      pyinstance.on("message", function (message) {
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
    return NextResponse.json({
      success: false,
      message: "Internal Server Error",
    });
  }
};