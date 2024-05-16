// Import necessary modules
import { NextRequest, NextResponse } from "next/server";
import path from "path";
import { writeFile } from "fs/promises";
import { File } from "buffer";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";

// Define the allowed file extensions
const allowedExtensions = [".csv"];

// Define the POST handler for the file upload
export const POST = async (req: NextRequest) => {
  const session = await getServerSession();

  const user = await prisma.user.findFirst({
    where: { email: session?.user.email! },
  });

  if(!user) {
    return NextResponse.redirect(`${req.nextUrl.origin}/auth/signin`)
  }
  
  const formData = await req.formData();
  const file = formData.get("file")?.valueOf() as File;

  if (!file) {
    return NextResponse.json(
      { message: "No files received." },
      { status: 400 }
    );
  }
  
  const encodedFilename = encodeURIComponent('past_winning_results.csv'); // Encode the file name
  const fileExtension = path.extname(encodedFilename).toLowerCase();

  // Check if the file extension is allowed
  if (!allowedExtensions.includes(fileExtension)) {
    return NextResponse.json(
      { message: "Invalid file type. Only CSV files are allowed." },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  try {
    await prisma.$transaction(async (tx) => {
      await writeFile(
        path.join(process.cwd(), "public/assets/" + encodedFilename),
        buffer
      );
    });
    return NextResponse.json({ message: "Success" });
  } catch (error) {
    console.log("Error occurred ", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      {
        status: 5000,
      }
    );
  }
};
