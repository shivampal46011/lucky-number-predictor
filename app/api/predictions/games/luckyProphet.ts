import { generateContent, LUCKYPROPHETSTRUCTUREFORGEMINI } from "../gemini";
import { getNumberDetailsFromPython } from "../data";
import { getNumbersFromHistoricalData } from "../data";
import { runPythonScript } from "../python";
import { getRandomInt } from "./util";

interface LuckyProphetInput {
    dream: string;
    fullName: string;
    dob: string;
}

export async function generateLuckyProphetPrediction(input: LuckyProphetInput) {
    try {
        const { dream, fullName, dob } = input;
        if(!dream && !fullName && !dob) {
            return {
                number: "0",
                message: "Please provide all the required information."
            };
        }

        // 1. Get fourBall numbers from historical data
        const oldWinningNumbersRaw = await runPythonScript('comparison.py');
        const oldWinningNumbersData = JSON.parse(oldWinningNumbersRaw);
        const fourBallNumbers = getNumbersFromHistoricalData(oldWinningNumbersData, 'fourBall');

        if (fourBallNumbers.length === 0) {
            console.warn("No fourBall numbers found in historical data.");
            return {
                number: "0",
                numerologyMessage: "No historical data available for Lucky Prophet."
            };
        }

        console.log("FourBall Numbers:", fourBallNumbers);

        // 2. Randomly select a number from the fourBall numbers
        const luckyNumber = fourBallNumbers[Math.floor(Math.random() * fourBallNumbers.length)];

        const luckyProphetPromptTextByUser = await prisma?.prompt.findUnique({
            where: {
                game: "lucky_prophet"
            }
        })


        const luckyProphetPromptText = `
        user prompt :- ${luckyProphetPromptTextByUser?.prompt || ""} & NOTE if user has asked you pick a lucky number use this ${luckyNumber} as lucky number and rest follow the prompt for message.
        `;
        const luckyProphetResult = await generateContent(luckyProphetPromptText, LUCKYPROPHETSTRUCTUREFORGEMINI);

        const parsedResult = JSON.parse(luckyProphetResult.response.text());

        console.log("Lucky Prophet Result:", parsedResult);

        const luckyProphetDetails = await getNumberDetailsFromPython("lucky_prophet", String(luckyNumber));
        const luckyProphetFrequency = luckyProphetDetails?.frequency || 0;

        console.log("Lucky Prophet Details:", {
            number: luckyNumber,
            numerologyMessage: parsedResult.numerologyMessage,
            frequency: luckyProphetFrequency,
        });

        return {
            number: luckyNumber,
            numerologyMessage: parsedResult.numerologyMessage,
            frequency: luckyProphetFrequency,
        };
    } catch (error: any) {
        console.error("Error in generateLuckyProphetPrediction:", error);
        return {
            number: "0",
            numerologyMessage: `Error generating prediction: ${error.message || error}`
        };
    }
}