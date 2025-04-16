import { NextRequest, NextResponse } from "next/server";
import { PythonShell, Options as PythonShellOptions } from "python-shell";
import { cwd } from "process";
import path from "path";
import { getServerSession } from "next-auth";
import prisma from "@/lib/prisma"; // Keep if needed for auth
import { authOptions } from "@/lib/authoptions";

// Define the structure expected from the Python script
interface FrequencyItem {
  number: number | string; // Number can be int or string depending on CSV read
  frequency: number;
}

interface PythonOutput {
  threeBallFrequencies?: FrequencyItem[];
  fourBallFrequencies?: FrequencyItem[];
  error?: string; // To catch errors reported by the python script itself
}

// Helper function to paginate an array of items
const paginateArray = (data: FrequencyItem[], page: number, itemsPerPage: number) => {
  const totalItems = data.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (page - 1) * itemsPerPage;
  const paginatedData = data.slice(startIndex, startIndex + itemsPerPage);
  return { paginatedData, totalItems, totalPages };
};

export const GET = async (req: NextRequest) => {
  try {
    // --- Authentication (Optional but recommended) ---
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    const user = await prisma.user.findUnique({
      where: { email: session.user.email! },
    });
    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 403 });
    }
    // --- End Authentication ---

    // --- Parse Pagination Query Params ---
    const searchParams = new URL(req.url).searchParams;
    const page = parseInt(searchParams.get("page") || "1", 10);
    const itemsPerPage = parseInt(searchParams.get("items") || "10", 10);

    // --- Run Python Script ---
    const pythonScriptPath = path.join(cwd(), "python"); // Directory containing the script
    const scriptName = "comparison.py";

    const options: PythonShellOptions = {
      mode: 'text', // Expect text output (JSON string)
      pythonPath: process.env.PYTHON_PATH, // Optional: specify python path if not in PATH
      scriptPath: pythonScriptPath,
      // args: [] can be added if needed
    };

    const pyinstanceResult = await new Promise<string>((resolve, reject) => {
      let output = '';
      const pyshell = new PythonShell(scriptName, options);

      pyshell.on('message', function (message) {
        output += message; // Collect all output
      });

      pyshell.end(function (err, code, signal) {
        if (err) {
          console.error("PythonShell Error:", err);
          // Reject with a structured error
          return reject(new Error(`Python script execution failed: ${err.message}`));
        }
        if (code !== 0) {
          console.error(`Python script exited with code ${code}, signal ${signal}`);
          // Attempt to parse output for potential error message from script
          try {
            const parsedError = JSON.parse(output);
            if (parsedError.error) {
              return reject(new Error(`Python script error: ${parsedError.error}`));
            }
          } catch (parseError) {
            // Ignore parse error if output wasn't JSON error
          }
          return reject(new Error(`Python script exited with non-zero code: ${code}`));
        }
        resolve(output);
      });
    });
    // --- End Python Script Execution ---

    // --- Parse Python Output ---
    let data: PythonOutput;
    try {
      data = JSON.parse(pyinstanceResult);
      // Check if the script itself reported an error
      if (data.error) {
        console.error("Error message from Python script:", data.error);
        return NextResponse.json(
          { success: false, message: `Script Error: ${data.error}` },
          { status: 500 }
        );
      }
      // Validate the structure a bit
      if (!data.threeBallFrequencies || !data.fourBallFrequencies) {
        console.error("Invalid data structure received from Python script:", data);
        throw new Error("Invalid data structure received from Python script.");
      }
    } catch (parseError) {
      console.error("Error parsing Python script output:", parseError);
      console.error("Raw output that failed parsing:", pyinstanceResult);
      return NextResponse.json(
        { success: false, message: "Failed to parse script results" },
        { status: 500 }
      );
    }
    // --- End Parsing ---

    // --- Apply Pagination ---
    const threeBallPaginated = paginateArray(data.threeBallFrequencies, page, itemsPerPage);
    const fourBallPaginated = paginateArray(data.fourBallFrequencies, page, itemsPerPage);
    // --- End Pagination ---

    // --- Return Data ---
    return NextResponse.json({
      threeBallFrequencies: threeBallPaginated.paginatedData,
      threeBallTotalItems: threeBallPaginated.totalItems,
      threeBallTotalPages: threeBallPaginated.totalPages,
      fourBallFrequencies: fourBallPaginated.paginatedData,
      fourBallTotalItems: fourBallPaginated.totalItems,
      fourBallTotalPages: fourBallPaginated.totalPages,
    });
  } catch (error: any) {
    console.error("API Route Error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
};
