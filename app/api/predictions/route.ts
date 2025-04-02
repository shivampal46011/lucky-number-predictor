import prisma from "@/lib/prisma";
import { PredictionType } from "@prisma/client";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import * as zod from "zod";
import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold, GenerateContentRequest, Content, Part, GenerationConfig, SchemaType } from "@google/generative-ai"; // Added GenerateContentRequest, Content, Part
import { PythonShell } from "python-shell";
import path from "path";
import { cwd } from "process";
import { authOptions } from "@/lib/authoptions";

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

const MAX_RETRIES = 5;
const createPredictionValidation = zod.object({
  detail: zod.string(),
  type: zod.nativeEnum(PredictionType),
});

// --- Initialize Gemini ---
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const geminiModel = genAI.getGenerativeModel({ model: "gemini-1.5-flash" }); // Or "gemini-pro", etc.

const generationConfig: GenerationConfig = {
  responseMimeType: "application/json",
  responseSchema: {
    type: SchemaType.OBJECT,
    properties: {
      number: {
        type: SchemaType.STRING,
        description: "The suggested lucky number based on analysis."
      },
      message: {
        type: SchemaType.STRING,
        description: "A brief explanation for choosing this number."
      }
    },
    required: ["number", "message"] // Ensure both fields are always present
  },
};

const safetySettings = [
    { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
    { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
    { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
    { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
];


let luckyNumbers: number[] = [];

export const POST = async (req: NextRequest) => {
  let retries = 0;

  const promptData = await prisma.prompt.findFirst();
  const basePrompt = promptData?.prompt || "Analyze the provided CSV data and user details using numerology to suggest a lucky number."; // Fallback

  while (retries < MAX_RETRIES) {
    try {
      const session = await getServerSession(authOptions);
      if (!session?.user) {
           return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
      }

      const parsedBody = await req.json();
      const validatedbody = createPredictionValidation.parse(parsedBody);

      // Fetch old winning numbers (Robust handling from previous step)
      const oldWinningNumbersRaw: string | null = await new Promise((resolve, reject) => {
            const pyinstance = new PythonShell(path.join(cwd(), "python", "comparison.py"));
            let output = '';
            pyinstance.on("message", (message) => { output += message; });
            pyinstance.on("close", () => resolve(output || "[]")); // Resolve with output or empty array string
            pyinstance.on("error", (err) => reject(err));
            pyinstance.end((err) => {
                 if (err && err.exitCode !== 0) reject(err);
                 // Resolve is handled by 'close' or 'error'
            });
       });

        let oldWinningNumbersData: any[] = [];
        try {
            oldWinningNumbersData = JSON.parse(oldWinningNumbersRaw || "[]");
            console.log("Parsed old winning numbers data count:", oldWinningNumbersData.length);
        } catch (parseError) {
            console.error("Failed to parse output from comparison.py:", parseError, "Raw:", oldWinningNumbersRaw);
            return NextResponse.json({ message: "Error processing historical data" }, { status: 500 });
        }

      const previousLuckyNumbersString = luckyNumbers.length > 0
          ? `Avoid predicting these numbers if possible as they were recently suggested: ${luckyNumbers.join(", ")}.`
          : "No recently suggested numbers to avoid.";

      // --- Construct Gemini Prompt (Simpler now, as structure is handled by config) ---
      const geminiPromptText = `
${basePrompt}

Historical winning numbers data (JSON):
\`\`\`json
${JSON.stringify(oldWinningNumbersData, null, 2)}
\`\`\`

Suggest a suitable lucky number from the historical data based on the user's details below, using numerology. Do not invent numbers not present in the data.

User detail: "${validatedbody.detail}"
Request type: ${validatedbody.type}

${previousLuckyNumbersString}

Provide the suggested number and a brief explanation.
`;
      // --- End Construct Gemini Prompt ---

      console.log("Sending prompt text to Gemini:", geminiPromptText);

      // --- Prepare Gemini Request Content ---
      const parts: Part[] = [{ text: geminiPromptText }];
      const contents: Content[] = [{ role: "user", parts }];
      const request: GenerateContentRequest = {
          contents,
          generationConfig, // Apply the config with schema
          safetySettings
      };
      // --- End Prepare Gemini Request Content ---


      // --- Call Gemini API ---
      const result = await geminiModel.generateContent(request);
      // --- End Call Gemini API ---

      // Check for safety blocks or other issues
      if (!result.response || !result.response.candidates || result.response.candidates.length === 0 || !result.response.candidates[0].content) {
           const blockReason = result.response?.promptFeedback?.blockReason;
           const safetyRatings = result.response?.promptFeedback?.safetyRatings;
           console.error("Gemini response blocked or empty. Finish reason:", blockReason);
           console.error("Safety Ratings:", safetyRatings);
           const errorMessage = `Gemini response error: ${blockReason || 'Empty response'}.`;
           // Provide more context if available
           // if (safetyRatings) errorMessage += ` Safety Ratings: ${JSON.stringify(safetyRatings)}`;
           throw new Error(errorMessage);
       }

      // --- Access Structured JSON Response ---
      // With responseSchema, Gemini should directly return the structured JSON object within the content part
      const geminiResponsePart = result.response.candidates[0].content.parts[0];

       if (!geminiResponsePart || !('text' in geminiResponsePart)) { // Gemini might return structured data differently, adjust if needed
           console.error("Unexpected response structure from Gemini:", geminiResponsePart);
           throw new Error("Could not extract prediction data from Gemini response.");
       }

       console.log("Raw Gemini Response Part Text (expecting JSON string):", geminiResponsePart.text);

      let parsedResponse: { number: string; message: string };
      try {
          // The text part should contain the JSON string matching the schema
          parsedResponse = JSON.parse(geminiResponsePart.text ?? "");

          // Optional: Validate structure again just in case schema wasn't fully enforced
          if (!parsedResponse.number || !parsedResponse.message) {
               throw new Error("Parsed JSON missing required 'number' or 'message' fields.");
           }

      } catch (jsonError) {
          console.error("Failed to parse JSON response from Gemini even with schema:", jsonError);
          console.error("Raw response part text was:", geminiResponsePart.text);
          throw new Error("Failed to parse prediction response.");
      }

      const luckyNumberPredicted = parsedResponse.number;
      const message = parsedResponse.message;
      // --- End Access Structured JSON Response ---


      // --- Add to recent numbers and manage list size ---
      const predictedNum = Number(luckyNumberPredicted);
      if (!isNaN(predictedNum)) {
           luckyNumbers.push(predictedNum);
            if (luckyNumbers.length > 50) luckyNumbers.shift();
            console.log("Updated luckyNumbers list:", luckyNumbers);
      } else {
          console.warn("Predicted lucky number is not a valid number:", luckyNumberPredicted);
      }
      // --- End Add to recent numbers ---

      console.log("Predicted Number:", luckyNumberPredicted);
      console.log("Explanation Message:", message);

      // --- Get Score from Python Script (Robust handling from previous step) ---
      const scoreResult: string | null = await new Promise((resolve, reject) => {
            const pyinstance = new PythonShell(path.join(cwd(), "python", "score.py"), { args: [String(luckyNumberPredicted)] });
            let scoreOutput = '';
            pyinstance.on("message", (msg) => { scoreOutput += msg; });
            pyinstance.on("close", () => {
                if (!scoreOutput) return reject(new Error("Score script produced no output."));
                try {
                    const result = JSON.parse(scoreOutput);
                    if (result && typeof result.win_possibility !== 'undefined' && typeof result.ratio !== 'undefined') {
                        resolve(`${result.win_possibility}/${result.ratio}`);
                    } else {
                        reject(new Error("Invalid score JSON structure."));
                    }
                } catch (e) { reject(new Error("Failed to parse score JSON.")); }
            });
            pyinstance.on("error", (err) => reject(err));
            pyinstance.end((err) => { if (err && err.exitCode !== 0) reject(err); });
        });

        if (!scoreResult) {
            throw new Error("Failed to get score from Python script.");
        }
        const score = scoreResult;
        console.log("Calculated Score:", score);

      // --- Save Prediction to DB ---
      await prisma.prediction.create({
        data: {
          type: validatedbody.type,
          number: Number(luckyNumberPredicted) || 0, // Handle potential NaN
          prediction: message,
          detail: validatedbody.detail,
          score: score,
        },
      });
      console.log("Prediction saved to database.");
      // --- End Save Prediction ---

      // --- Return Success Response ---
      return NextResponse.json({
        result: {
          number: luckyNumberPredicted,
          explanation: message,
          score: score,
        },
      });
      // --- End Success Response ---

    } catch (error: any) {
      retries++;
      console.error(`Prediction attempt ${retries} failed:`, error.message || error);
      // console.error("Stack trace:", error.stack);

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
       await new Promise(resolve => setTimeout(resolve, 500 * retries)); // Exponential backoff might be better
    }
  }

   // Fallback if loop finishes without success (should be rare)
   return NextResponse.json(
       { message: "Failed to generate prediction after multiple retries." },
       { status: 500 }
   );
};