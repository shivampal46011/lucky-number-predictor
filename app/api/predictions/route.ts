import prisma from "@/lib/prisma";
import { Balls, InputSchema, PredictionType } from "@prisma/client";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import * as zod from "zod";
import { authOptions } from "@/lib/authoptions";
import { tarotValidation, luckyNumberValidation, luckyWheelValidation, luckyProphetValidation, luckyBallValidation } from "./games/validation";
import { generateTarotPrediction } from "./games/tarot";
import { generateLuckyNumberPrediction } from "./games/luckyNumber";
import { generateLuckyWheelPrediction } from "./games/luckyWheel";
import { generateLuckyProphetPrediction } from "./games/luckyProphet";
import { generateLuckyBallPrediction } from "./games/luckyBall";
import { getNumberDetailsFromPython } from "./data";
import { runPythonScript } from "./python";

// Combine all validation schemas into one
const predictionValidation = zod.discriminatedUnion("game", [
    tarotValidation,
    luckyNumberValidation,
    luckyWheelValidation,
    luckyProphetValidation,
    luckyBallValidation,
]);

export const GET = async (req: NextRequest) => {
    // ... (unchanged GET handler logic)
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

        console.log(`Found ${predictions.length} predictions, total items: ${totalPages}, total pages: ${totalPages}`);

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

export const POST = async (req: NextRequest) => {
    console.log("POST /api/predictions called");
    let retries = 0;

    while (retries < 3) {
        try {
            // const session = await getServerSession(authOptions);
            // if (!session?.user) {
            //     console.warn("Unauthorized POST request to /api/predictions");
            //     return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
            // }

            const parsedBody = await req.json();
            const validatedBody = predictionValidation.parse(parsedBody);
            console.log(`Prediction request received: Game=${validatedBody.game}`);

            let luckyNumberPredicted: string = "0";
            let responseData: any;

            switch (validatedBody.game) {
                case "tarot":
                    responseData = await generateTarotPrediction();
                    luckyNumberPredicted = responseData.number;
                    break;
                case "lucky_number":
                    responseData = await generateLuckyNumberPrediction(validatedBody);
                    luckyNumberPredicted = String(responseData.number);
                    break;
                case "lucky_wheel":
                    responseData = await generateLuckyWheelPrediction();
                    luckyNumberPredicted = responseData.number;
                    break;
                case "lucky_prophet":
                    // @ts-ignore
                    responseData = await generateLuckyProphetPrediction(validatedBody);
                    luckyNumberPredicted = responseData.number;
                    break;
                case "lucky_ball":
                    responseData = await generateLuckyBallPrediction();
                    luckyNumberPredicted = responseData.number;
                    break;
                default:
                    console.warn(`Unknown game type: ${validatedBody}`);
                    return NextResponse.json({ message: "Invalid game type" }, { status: 400 });
            }

            const predictionType: PredictionType = PredictionType[validatedBody.game.toUpperCase() as keyof typeof PredictionType] || PredictionType.LUCKY_NUMBER;

            console.log(`Saving prediction: Number=${luckyNumberPredicted}, Type=${predictionType}`);
            await prisma.prediction.create({
                data: {
                    type: predictionType,
                    game: validatedBody.game,
                    number: Number(luckyNumberPredicted) || 0,
                    prediction: validatedBody.game.toUpperCase(),
                    detail: validatedBody.game,
                    ball: validatedBody.game === "lucky_number" ? (validatedBody.luckyNumber.toString().length === 2 ? Balls.THREE_BALL : Balls.FOUR_BALL) : validatedBody.game === "lucky_wheel" ? Balls.THREE_BALL : Balls.FOUR_BALL,
                    input: InputSchema.NA
                },
            });

            console.log("Prediction saved successfully to database.");

            return NextResponse.json({ result: responseData });

        } catch (error: any) {
            retries++;
            console.error(`Prediction attempt ${retries}/${3} failed:`, error.message || error);

            if (error instanceof zod.ZodError) {
                console.warn("Validation error:", error.issues);
                return NextResponse.json(
                    { message: "Invalid input data", errors: error.issues },
                    { status: 400 }
                );
            }

            await new Promise(resolve => setTimeout(resolve, 600 * retries));
        }
    }

    console.error("Prediction loop completed without success or specific error after retries.");
    return NextResponse.json(
        { message: "Failed to generate prediction after multiple retries due to an unexpected issue." },
        { status: 500 }
    );
};