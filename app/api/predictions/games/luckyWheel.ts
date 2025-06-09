import { generateContent, LUCKYWHEELSTRUCTUREFORGEMINI } from "../gemini";
import { getNumberDetailsFromPython } from "../data";
import { getNumbersFromHistoricalData } from "../data";
import { runPythonScript } from "../python";
import { getRandomInt } from "./util";

export async function generateLuckyWheelPrediction() {
    try {
        const oldWinningNumbersRaw = await runPythonScript('comparison.py');
        const oldWinningNumbersData = JSON.parse(oldWinningNumbersRaw);
        // 1. Get threeBall numbers from historical data
        const threeBallNumbers = getNumbersFromHistoricalData(oldWinningNumbersData, 'threeBall');
        if (threeBallNumbers.length === 0) {
            console.warn("No threeBall numbers found in historical data.");
            return {
                number: "0",
                message: "No historical data available for Lucky Wheel"
            };
        }
        // 2. Randomly select a number from the threeBall numbers
        const luckyNumber = threeBallNumbers[Math.floor(Math.random() * threeBallNumbers.length)];

        const luckyWheelPromptText = await prisma?.prompt.findUnique({
            where: {
                game: "lucky_wheel"
            }
        })

        const geminiResponse = await generateContent(`user prompt :- ${luckyWheelPromptText?.prompt || ""} & NOTE if user has asked you pick a lucky number use this ${luckyNumber} as lucky number and rest follow the prompt for message`, LUCKYWHEELSTRUCTUREFORGEMINI);

        const luckyWheelDetails = await getNumberDetailsFromPython("lucky_wheel", String(luckyNumber));

        const result: { message: string, number: number } = JSON.parse(geminiResponse.response.text());

        return {
            number: luckyNumber,
            message: result.message,
            frequency: luckyWheelDetails?.frequency || 0,
        };
    } catch (error: any) {
        console.error("Error in generateLuckyWheelPrediction:", error);
        return {
            number: "0",
            message: `Error generating prediction: ${error.message || error}`
        };
    }
}