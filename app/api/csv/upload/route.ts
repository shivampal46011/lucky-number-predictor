// Import necessary modules
import { NextRequest, NextResponse } from "next/server";
import path from "path";
import { writeFile } from "fs/promises";
import { File } from "buffer";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { PythonShell } from "python-shell";
import { argv, cwd } from "process";
import { authOptions } from "@/lib/authoptions";

export const dynamic = "force-dynamic";


// Define the allowed file extensions
const allowedExtensions = [".csv"];

// Define the POST handler for the file upload
export const POST = async (req: NextRequest) => {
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
  const formData = await req.formData();
  const file = formData.get("file")?.valueOf() as File;
  const inputData = formData.get("inputData");

  if (!file && !inputData) {
    return NextResponse.json(
      { message: "No files or input data received." },
      { status: 400 }
    );
  }

  try {
    let pyOptions = [];
    let pyScriptPath = path.join(cwd(), "python", "add_results.py");

    if (file) {
      const encodedFilename = encodeURIComponent("temp_update.csv");
      const fileExtension = path.extname(encodedFilename).toLowerCase();

      // Check if the file extension is allowed
      if (!allowedExtensions.includes(fileExtension)) {
        return NextResponse.json(
          { message: "Invalid file type. Only CSV files are allowed." },
          { status: 400 }
        );
      }

      const buffer = Buffer.from(await file.arrayBuffer());
        await writeFile(
          path.join(process.cwd(), "public/csv/" + encodedFilename),
          buffer
        );

      pyOptions.push(path.join(process.cwd(), "public/csv/" + encodedFilename))
    }

    if (inputData) {
      pyOptions.push(JSON.stringify(inputData))
    }

    console.log(pyOptions)
    const pyinstanceResult = await new Promise((resolve, reject) => {
      const pyinstance = new PythonShell(pyScriptPath, {
        args: pyOptions
      });
      pyinstance.on("message", function (message) {
        console.log(message)
        resolve(message);
      });
      pyinstance.end((err) => reject(err));
    });

    return NextResponse.json({ message: "Success" });
  } catch (error) {
    console.log("Error occurred ", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
};
