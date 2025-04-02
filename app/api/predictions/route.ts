/**
 * File: app/api/predictions/route.ts
 *
 * API endpoint for generating lucky number predictions.
 * - Uses Google Gemini for predictions when historical data is available.
 * - Falls back to random number generation if no historical data exists.
 * - Retrieves win/loss scores from a Python script.
 * - Includes error handling, retries, and session validation.
 */

import prisma from "@/lib/prisma";
import { PredictionType } from "@prisma/client";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import * as zod from "zod";

// Gemini Imports
import {
    GoogleGenerativeAI,
    HarmCategory,
    HarmBlockThreshold,
    GenerateContentRequest,
    Content,
    Part,
    GenerationConfig,
    SchemaType
} from "@google/generative-ai";

// PythonShell Imports
import { PythonShell, Options as PythonShellOptions } from "python-shell"; // Added Options type
import path from "path";
import { cwd } from "process";

// Auth Imports
import { authOptions } from "@/lib/authoptions";


// --- GET Handler: Retrieve existing predictions ---
export const GET = async (req: NextRequest) => {
    console.log("GET /api/predictions called");
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            console.warn("Unauthorized GET request to /api/predictions");
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const searchParams = new URL(req.url).searchParams;
        const page = parseInt(searchParams.get("page") || "1", 10);
        const itemsPerPage = parseInt(searchParams.get("items") || "10", 10); // Default to 10
        const type = searchParams.get("type") as PredictionType | "ALL" | null;
        const searchTerm = searchParams.get("search") || "";

        console.log(`Fetching predictions: page=${page}, items=${itemsPerPage}, type=${type}, search='${searchTerm}'`);

        const whereClause: any = {
            OR: [
                { detail: { contains: searchTerm, mode: "insensitive" } },
                { prediction: { contains: searchTerm, mode: "insensitive" } },
                { score: { contains: searchTerm, mode: "insensitive" } }, // Ensure case-insensitive if score is string
            ],
        };

        // Add type filtering if a specific type (not "ALL") is provided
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

        console.log(`Found ${predictions.length} predictions, total items: ${totalItems}, total pages: ${totalPages}`);

        return NextResponse.json({
            results: predictions,
            totalPages,
            totalItems,
        });
    } catch (error) {
        console.error("Error fetching predictions:", error);
        return NextResponse.json(
            { message: "Internal Server Error while fetching predictions" },
            { status: 500 }
        );
    }
};


// --- POST Handler: Generate new prediction ---

// Constants and Schema
const MAX_RETRIES = 3; // Reduced retries for potentially faster failure feedback
const RETRY_DELAY_MS = 600;
const createPredictionValidation = zod.object({
    detail: zod.string().min(1, "Detail cannot be empty"), // Added validation
    type: zod.nativeEnum(PredictionType),
});

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const geminiModel = genAI.getGenerativeModel({ model: "gemini-1.5-flash" }); // Ensure this model supports JSON mode

// Define Gemini Generation Config with Schema
const generationConfig: GenerationConfig = {
    // temperature: 0.7, // Optional: Adjust creativity
    responseMimeType: "application/json",
    responseSchema: {
        type: SchemaType.OBJECT,
        properties: {
            number: { type: SchemaType.STRING, description: "The suggested lucky number based on analysis." },
            message: { type: SchemaType.STRING, description: "A brief explanation for choosing this number." }
        },
        required: ["number", "message"]
    },
};

// Define Safety Settings
const safetySettings = [
    { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
    { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
    { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
    { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
];

// In-memory store for recently suggested numbers
let luckyNumbers: number[] = [];
const MAX_LUCKY_NUMBERS_MEMORY = 50;

// --- Helper Function to run Python Scripts ---
async function runPythonScript(scriptName: string, args: string[] = []): Promise<string> {
    const scriptPath = path.join(cwd(), "python", scriptName);
    const options: PythonShellOptions = {
        mode: 'text', // Ensure text mode
        pythonPath: process.env.PYTHON_PATH, // Optional: Specify python path if needed
        // pythonOptions: ['-u'], // Optional: Unbuffered output
        scriptPath: path.dirname(scriptPath), // Specify directory containing the script
        args: args
    };

    console.log(`Running Python script: ${scriptName} with args: ${args.join(', ')}`);

    return new Promise((resolve, reject) => {
        let output = '';
        const pyShell = new PythonShell(path.basename(scriptPath), options);

        pyShell.on('message', (message) => {
            // console.log(`[${scriptName} output]: ${message}`); // Verbose logging
            output += message; // Accumulate output
        });

        pyShell.on('stderr', (stderr) => {
            console.warn(`[${scriptName} stderr]: ${stderr}`);
            // Decide if stderr should cause rejection - sometimes libraries print warnings here
            // For now, we log it but don't reject unless there's also an error event or non-zero exit.
        });

        pyShell.on('error', (err) => {
            console.error(`Error executing Python script ${scriptName}:`, err);
            reject(new Error(`Python script '${scriptName}' execution error.`));
        });

        pyShell.end((err, code, signal) => {
            if (err) {
                console.error(`Python script ${scriptName} ended with error:`, err);
                reject(new Error(`Python script '${scriptName}' failed.`));
            } else if (code !== 0 && code !== null) {
                 console.error(`Python script ${scriptName} exited with code ${code}.`);
                 reject(new Error(`Python script '${scriptName}' exited abnormally (code ${code}). Output: ${output}`));
            } else {
                console.log(`Python script ${scriptName} finished successfully. Raw output length: ${output.length}`);
                resolve(output); // Resolve with the accumulated output
            }
        });
    });
}


// --- Helper Function to get Score ---
async function getScoreFromPython(numberToScore: string): Promise<string | null> {
    console.log(`Requesting score for number: ${numberToScore}`);
    try {
        const scoreOutput = await runPythonScript('score.py', [String(numberToScore)]);

        if (!scoreOutput) {
            console.warn(`Score script produced no output for number ${numberToScore}.`);
            return null; // Treat no output as failure to get score
        }

        const result = JSON.parse(scoreOutput);
        if (result && typeof result.win_possibility !== 'undefined' && typeof result.ratio !== 'undefined') {
            const scoreString = `${result.win_possibility}/${result.ratio}`;
            console.log(`Score received for ${numberToScore}: ${scoreString}`);
            return scoreString;
        } else {
            console.error(`Invalid score JSON structure for ${numberToScore}:`, result);
            return null;
        }
    } catch (error) {
        console.error(`Error getting or parsing score for ${numberToScore}:`, error);
        return null; // Return null on any error during scoring
    }
}


// --- Main POST Handler ---
export const POST = async (req: NextRequest) => {
    console.log("POST /api/predictions called");
    let retries = 0;

    const promptData = await prisma.prompt.findFirst();
    const basePrompt = promptData?.prompt || "Analyze historical data and user details using numerology to suggest a lucky number.";

    while (retries < MAX_RETRIES) {
        try {
            // 1. Authorization and Validation
            const session = await getServerSession(authOptions);
            if (!session?.user) {
                console.warn("Unauthorized POST request to /api/predictions");
                // No retry for auth errors
                return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
            }

            const parsedBody = await req.json();
            const validatedbody = createPredictionValidation.parse(parsedBody);
            console.log(`Prediction request received: Type=${validatedbody.type}, Detail='${validatedbody.detail}'`);

            // 2. Fetch Historical Data
            let oldWinningNumbersData: any[] = [];
            try {
                const oldWinningNumbersRaw = await runPythonScript('comparison.py');
                // Attempt to parse, default to empty array if empty or invalid JSON
                oldWinningNumbersData = oldWinningNumbersRaw ? JSON.parse(oldWinningNumbersRaw) : [];
                 if (!Array.isArray(oldWinningNumbersData)) {
                    console.warn("Parsed historical data is not an array, defaulting to empty. Raw:", oldWinningNumbersRaw);
                    oldWinningNumbersData = [];
                }
                console.log(`Parsed ${oldWinningNumbersData.length} historical winning numbers.`);
            } catch (error) {
                console.error("Failed to run or parse comparison.py output:", error);
                // Decide if this is retryable or fatal. Let's make it fatal for now.
                return NextResponse.json({ message: "Error processing historical data" }, { status: 500 });
            }

            // 3. Determine Prediction Path (Random or AI)
            let luckyNumberPredicted: string;
            let message: string;
            let score: string;

            if (oldWinningNumbersData.length === 0) {
                // ----- Fallback: No Historical Data -----
                console.log("No historical data found. Generating random prediction.");

                const minRandom = 1; // Define range for random number
                const maxRandom = 999;
                const randomNumber = Math.floor(Math.random() * (maxRandom - minRandom + 1)) + minRandom;

                luckyNumberPredicted = String(randomNumber);
                message = `Selected randomly due to lack of historical data. May it bring you fresh luck! (No past data used).`;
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

                // Construct prompt text (less crucial about format due to responseSchema)
                const geminiPromptText = `
${basePrompt}

Historical winning numbers data (JSON):
\`\`\`json
${JSON.stringify(oldWinningNumbersData)}
\`\`\`

Suggest a suitable lucky number from the historical data based on the user's details below, using numerology. Prioritize numbers present in the data.

User detail: "${validatedbody.detail}"
Request type: ${validatedbody.type}

${previousLuckyNumbersString}

Provide the suggested number and a brief explanation based *only* on the data and numerology analysis. Respond in the required JSON format.
`;
                // Note: Avoid logging the full prompt with potentially large data in production environments
                console.log("Sending prompt text to Gemini (excluding data)...");

                // Prepare and send request to Gemini
                const parts: Part[] = [{ text: geminiPromptText }];
                const contents: Content[] = [{ role: "user", parts }];
                const request: GenerateContentRequest = { contents, generationConfig, safetySettings };

                const result = await geminiModel.generateContent(request);

                // Validate Gemini response
                if (!result.response || !result.response.candidates || result.response.candidates.length === 0 || !result.response.candidates[0].content) {
                    const blockReason = result.response?.promptFeedback?.blockReason;
                    const safetyRatings = result.response?.promptFeedback?.safetyRatings;
                    console.error("Gemini response blocked or empty. Finish reason:", blockReason, "Ratings:", safetyRatings);
                    throw new Error(`Gemini response error: ${blockReason || 'Empty or invalid response'}.`);
                }

                // Extract and parse JSON response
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
                    throw new Error("Failed to parse prediction response from AI.");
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
                    console.warn(`Failed to get score for ${luckyNumberPredicted}. Using default error score.`);
                    score = "ERR/ERR"; // Indicate score retrieval failure
                } else {
                    score = scoreResult;
                }
                console.log(`Gemini Prediction: Number=${luckyNumberPredicted}, Message=${message.substring(0, 50)}..., Score=${score}`);
                // ----- End Gemini Prediction -----
            }

            // 4. Save Prediction to Database
            console.log(`Saving prediction: Number=${luckyNumberPredicted}, Score=${score}, Type=${validatedbody.type}`);
            await prisma.prediction.create({
                data: {
                    type: validatedbody.type,
                    number: Number(luckyNumberPredicted) || 0, // Ensure number, default if NaN
                    prediction: message,
                    detail: validatedbody.detail,
                    score: score,
                },
            });
            console.log("Prediction saved successfully to database.");

            // 5. Return Success Response
            return NextResponse.json({
                result: {
                    number: luckyNumberPredicted,
                    explanation: message,
                    score: score,
                },
            });
            // --- Success Exit Point ---

        } catch (error: any) {
            retries++;
            console.error(`Prediction attempt ${retries}/${MAX_RETRIES} failed:`, error.message || error);
            // console.error("Stack trace:", error.stack); // Uncomment for detailed debugging

            if (error instanceof zod.ZodError) {
                console.warn("Validation error:", error.issues);
                // No retry for validation errors
                return NextResponse.json(
                    { message: "Invalid input data", errors: error.issues },
                    { status: 400 }
                );
            }

            // Check if max retries reached
            if (retries >= MAX_RETRIES) {
                console.error("Max retries reached. Failing prediction.");
                return NextResponse.json(
                    { message: `Failed to generate prediction after ${MAX_RETRIES} attempts: ${error.message || 'Internal Server Error'}` },
                    { status: 500 }
                );
            }

            // Wait before retrying (simple backoff)
            console.log(`Waiting ${RETRY_DELAY_MS * retries}ms before next retry...`);
            await new Promise(resolve => setTimeout(resolve, RETRY_DELAY_MS * retries));
        }
    }

    // Fallback if loop somehow finishes without returning (should not happen with current logic)
    console.error("Prediction loop completed without success or specific error after retries.");
    return NextResponse.json(
        { message: "Failed to generate prediction after multiple retries due to an unexpected issue." },
        { status: 500 }
    );
};