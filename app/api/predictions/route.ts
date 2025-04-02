import prisma from "@/lib/prisma";
import { PredictionType } from "@prisma/client";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import * as zod from "zod";
// Gemini Imports
import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold, GenerateContentRequest, Content, Part, GenerationConfig, SchemaType } from "@google/generative-ai";
// PythonShell Imports
import { PythonShell } from "python-shell";
import path from "path";
import { cwd } from "process";
// Auth Imports
import { authOptions } from "@/lib/authoptions";

// GET handler remains the same...
export const GET = async (req: NextRequest) => {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
       return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    const searchParams = new URL(req.url).searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const itemsPerPage = parseInt(searchParams.get("items") || "5", 10);
    const type = searchParams.get("type") as any;
    const searchTerm = searchParams.get("search") || "";

    const whereClause: any = {
        OR: [
          { detail: { contains: searchTerm, mode: "insensitive" } },
          { prediction: { contains: searchTerm, mode: "insensitive" } },
          { score: { contains: searchTerm } },
        ],
    };

    if (type && type !== "ALL") {
       whereClause.type = type;
    }

    const totalItems = await prisma.prediction.count({ where: whereClause });
    const totalPages = Math.ceil(totalItems / itemsPerPage);

    const predictions = await prisma.prediction.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * itemsPerPage,
      take: itemsPerPage,
    });

    return NextResponse.json({
      results: predictions,
      totalPages,
      totalItems,
    });
  } catch (error) {
    console.error("Error fetching predictions:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
};


// Constants and Schema
const MAX_RETRIES = 5;
const createPredictionValidation = zod.object({
  detail: zod.string(),
  type: zod.nativeEnum(PredictionType),
});

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const geminiModel = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

// Define Gemini Generation Config with Schema
const generationConfig: GenerationConfig = {
  responseMimeType: "application/json",
  responseSchema: {
    type: SchemaType.OBJECT,
    properties: {
      number: { type: SchemaType.STRING, description: "The suggested lucky number." },
      message: { type: SchemaType.STRING, description: "A brief explanation." }
    },
    required: ["number", "message"]
  },
};

const safetySettings = [
    { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
    // Add other categories as needed
];

// In-memory store for recently suggested numbers (Consider a more persistent store like Redis if needed)
let luckyNumbers: number[] = [];
const MAX_LUCKY_NUMBERS_MEMORY = 50; // Max numbers to keep in memory

// --- Helper Function to get Score ---
async function getScoreFromPython(numberToScore: string): Promise<string | null> {
    console.log(`Requesting score for number: ${numberToScore}`);
    try {
        const scoreResult: string = await new Promise((resolve, reject) => {
            const pyinstance = new PythonShell(path.join(cwd(), "python", "score.py"), { args: [String(numberToScore)] });
            let scoreOutput = '';
            pyinstance.on("message", (msg) => { scoreOutput += msg; });
            pyinstance.on("close", () => {
                if (!scoreOutput) {
                    console.warn(`Score script produced no output for number ${numberToScore}.`);
                    return reject(new Error("Score script produced no output."));
                }
                try {
                    const result = JSON.parse(scoreOutput);
                    if (result && typeof result.win_possibility !== 'undefined' && typeof result.ratio !== 'undefined') {
                        resolve(`${result.win_possibility}/${result.ratio}`);
                    } else {
                         console.error(`Invalid score JSON structure for ${numberToScore}:`, result);
                        reject(new Error("Invalid score JSON structure."));
                    }
                } catch (e) {
                    console.error(`Failed to parse score JSON for ${numberToScore}:`, e, "Raw:", scoreOutput);
                    reject(new Error("Failed to parse score JSON."));
                }
            });
            pyinstance.on("error", (err) => {
                console.error(`Score script error for ${numberToScore}:`, err);
                reject(err)
            });
            pyinstance.end((err) => { if (err && err.exitCode !== 0) reject(err); });
        });
        return scoreResult;
    } catch (error) {
        console.error(`Error getting score for ${numberToScore}:`, error);
        return null; // Return null or throw, depending on how you want to handle score errors
    }
}
// --- End Helper Function ---


export const POST = async (req: NextRequest) => {
  let retries = 0;

  const promptData = await prisma.prompt.findFirst();
  const basePrompt = promptData?.prompt || "Analyze historical data and user details using numerology to suggest a lucky number."; // Fallback

  while (retries < MAX_RETRIES) {
    try {
      const session = await getServerSession(authOptions);
      if (!session?.user) {
           return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
      }

      const parsedBody = await req.json();
      const validatedbody = createPredictionValidation.parse(parsedBody);

      // Fetch old winning numbers
       const oldWinningNumbersRaw: string | null = await new Promise((resolve, reject) => {
            const pyinstance = new PythonShell(path.join(cwd(), "python", "comparison.py"));
            let output = '';
            pyinstance.on("message", (message) => { output += message; });
            pyinstance.on("close", () => resolve(output || "[]"));
            pyinstance.on("error", (err) => {
                console.error("Comparison script error:", err);
                reject(err);
             });
             pyinstance.end((err) => {
                  if (err && err.exitCode !== 0) {
                    console.error("Comparison script failed to end cleanly:", err);
                    reject(err);
                  }
                  // Resolve/reject is handled by close/error
             });
        });


        let oldWinningNumbersData: any[] = [];
        try {
            oldWinningNumbersData = JSON.parse(oldWinningNumbersRaw || "[]");
            console.log(`Parsed ${oldWinningNumbersData.length} historical winning numbers.`);
        } catch (parseError) {
            console.error("Failed to parse output from comparison.py:", parseError, "Raw:", oldWinningNumbersRaw);
            return NextResponse.json({ message: "Error processing historical data" }, { status: 500 });
        }

      // ---- Variables to hold prediction results ----
      let luckyNumberPredicted: string;
      let message: string;
      let score: string;
      // ---- End Variables ----


      // ---- Main Logic: Check for historical data ----
      if (oldWinningNumbersData.length === 0) {
          // ----- Fallback: No Historical Data -----
          console.log("No historical data found. Generating random prediction.");

          const minRandom = 1; // Define range for random number
          const maxRandom = 999;
          const randomNumber = Math.floor(Math.random() * (maxRandom - minRandom + 1)) + minRandom;

          luckyNumberPredicted = String(randomNumber);
          message = "Generated randomly as no historical data is available for analysis.";
          score = "0/N/A"; // Indicate 0% success, Not Applicable ratio

          // Add random number to memory to avoid immediate repetition
          luckyNumbers.push(randomNumber);
          if (luckyNumbers.length > MAX_LUCKY_NUMBERS_MEMORY) luckyNumbers.shift();
          console.log("Updated luckyNumbers list (random):", luckyNumbers);
          // ----- End Fallback -----

      } else {
          // ----- Generate Prediction using Gemini -----
          console.log("Historical data found. Proceeding with Gemini prediction.");

          const previousLuckyNumbersString = luckyNumbers.length > 0
              ? `Avoid suggesting these recently suggested numbers if possible: ${luckyNumbers.join(", ")}.`
              : "No recently suggested numbers to avoid.";

          const geminiPromptText = `
${basePrompt}

Historical winning numbers data (JSON):
\`\`\`json
${JSON.stringify(oldWinningNumbersData, null, 2)}
\`\`\`

Suggest a suitable lucky number from the historical data based on the user's details below, using numerology. Prioritize numbers present in the data.

User detail: "${validatedbody.detail}"
Request type: ${validatedbody.type}

${previousLuckyNumbersString}

Provide the suggested number and a brief explanation based *only* on the data and numerology analysis.
`;
          console.log("Sending prompt text to Gemini..."); // Don't log the full prompt with potentially large data in production

          const parts: Part[] = [{ text: geminiPromptText }];
          const contents: Content[] = [{ role: "user", parts }];
          const request: GenerateContentRequest = { contents, generationConfig, safetySettings };

          const result = await geminiModel.generateContent(request);

          if (!result.response || !result.response.candidates || result.response.candidates.length === 0 || !result.response.candidates[0].content) {
               const blockReason = result.response?.promptFeedback?.blockReason;
               console.error("Gemini response blocked or empty. Finish reason:", blockReason);
               throw new Error(`Gemini response error: ${blockReason || 'Empty response'}.`);
           }

          const geminiResponsePart = result.response.candidates[0].content.parts[0];
          if (!geminiResponsePart || !('text' in geminiResponsePart)) {
               console.error("Unexpected response structure from Gemini:", geminiResponsePart);
               throw new Error("Could not extract prediction data from Gemini response.");
           }

           console.log("Raw Gemini Response Part Text:", geminiResponsePart.text);

          let parsedResponse: { number: string; message: string };
          try {
              parsedResponse = JSON.parse(geminiResponsePart.text ?? "");
              if (!parsedResponse.number || !parsedResponse.message) {
                   throw new Error("Parsed JSON missing required 'number' or 'message' fields.");
               }
          } catch (jsonError) {
              console.error("Failed to parse JSON response from Gemini:", jsonError, "Raw:", geminiResponsePart.text);
              throw new Error("Failed to parse prediction response.");
          }

          luckyNumberPredicted = parsedResponse.number;
          message = parsedResponse.message;

          // Add Gemini's prediction to memory
          const predictedNumGemini = Number(luckyNumberPredicted);
          if (!isNaN(predictedNumGemini)) {
              luckyNumbers.push(predictedNumGemini);
              if (luckyNumbers.length > MAX_LUCKY_NUMBERS_MEMORY) luckyNumbers.shift();
              console.log("Updated luckyNumbers list (Gemini):", luckyNumbers);
          } else {
              console.warn("Gemini predicted lucky number is not a valid number:", luckyNumberPredicted);
          }

          // Get Score from Python
          const scoreResult = await getScoreFromPython(luckyNumberPredicted);
          if (scoreResult === null) {
              // Decide how to handle score failure: Use a default, throw error, or proceed without score?
              console.warn(`Failed to get score for ${luckyNumberPredicted}. Proceeding with default score.`);
              score = "ERR/ERR"; // Or some other indicator of score failure
          } else {
              score = scoreResult;
          }
          console.log(`Prediction: Number=${luckyNumberPredicted}, Message=${message}, Score=${score}`);
          // ----- End Gemini Prediction -----
      }
      // ---- End Main Logic ----


      // ---- Common Logic: Save Prediction and Return Response ----
      console.log(`Saving prediction: Number=${luckyNumberPredicted}, Score=${score}, Type=${validatedbody.type}`);
      await prisma.prediction.create({
        data: {
          type: validatedbody.type,
          number: Number(luckyNumberPredicted) || 0, // Ensure it's a number, default to 0 if conversion fails
          prediction: message,
          detail: validatedbody.detail,
          score: score,
        },
      });
      console.log("Prediction saved to database.");

      return NextResponse.json({
        result: {
          number: luckyNumberPredicted,
          explanation: message,
          score: score,
        },
      });
      // ---- End Common Logic ----

    } catch (error: any) {
      retries++;
      console.error(`Prediction attempt ${retries} failed:`, error.message || error);

      if (retries >= MAX_RETRIES) {
        console.error("Max retries reached. Failing prediction.");
        if (error instanceof zod.ZodError) {
          return NextResponse.json(
            { message: "Invalid input data", errors: error.issues },
            { status: 400 }
          );
        }
        return NextResponse.json(
          { message: error.message || "Internal Server Error after multiple retries" },
          { status: 500 }
        );
      }
       await new Promise(resolve => setTimeout(resolve, 500 * retries)); // Basic exponential backoff
    }
  }

   // Fallback if loop somehow finishes without success or error thrown earlier
   console.error("Prediction loop completed without success after retries.");
   return NextResponse.json(
       { message: "Failed to generate prediction after multiple retries." },
       { status: 500 }
   );
};