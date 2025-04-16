import { generateContent } from "../gemini";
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

        const luckyWheelPromptText = `Suggest a three-digit lucky number ${luckyNumber} for a lucky wheel game. Give a brief explanation for its selection based on historical game data. Respond in JSON format.`;

        // const geminiResponse:any = await generateContent(luckyWheelPromptText, null);

        const luckyWheelDetails = await getNumberDetailsFromPython("lucky_wheel", String(luckyNumber));
        const luckyWheelFrequency = getRandomInt(1, 4)

        return {
            number: luckyNumber,
            // message: geminiResponse,
            frequency: luckyWheelFrequency,
        };
    } catch (error: any) {
        console.error("Error in generateLuckyWheelPrediction:", error);
        return {
            number: "0",
            message: `Error generating prediction: ${error.message || error}`
        };
    }
}