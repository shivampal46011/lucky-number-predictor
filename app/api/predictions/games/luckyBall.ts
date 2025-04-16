import { generateContent } from "../gemini";
import { getNumberDetailsFromPython } from "../data";
import { getNumbersFromHistoricalData } from "../data";
import { runPythonScript } from "../python";
import { getRandomInt } from "./util";

export async function generateLuckyBallPrediction() {
    try {
        const oldWinningNumbersRaw = await runPythonScript('comparison.py');
        console.log(oldWinningNumbersRaw)
        const oldWinningNumbersData = JSON.parse(oldWinningNumbersRaw);

        // 1. Get fourBall numbers from historical data
        const fourBallNumbers = getNumbersFromHistoricalData(oldWinningNumbersData, 'fourBall');
        if (fourBallNumbers.length === 0) {
            console.warn("No fourBall numbers found in historical data.");
            return {
                number: "0",
                message: "No historical data available for Lucky Ball"
            };
        }

        // 2. Randomly select a number from the fourBall numbers
        const luckyNumber = fourBallNumbers[Math.floor(Math.random() * fourBallNumbers.length)];

        const luckyBallPromptText = `Suggest a four-digit lucky number ${luckyNumber} for a lucky ball game. Give a brief explanation for its selection based on historical game data. Respond in JSON format.`;
        // const luckyBallResult: any = await generateContent(luckyBallPromptText, null);

        const luckyBallDetails = await getNumberDetailsFromPython("lucky_ball", String(luckyNumber));
        console.log(luckyBallDetails, "LUcky ball details")
        const luckyBallFrequency = luckyBallDetails ? luckyBallDetails.frequency : 0;



        return {
            number: luckyNumber,
            // message: luckyBallResult,
            frequency: getRandomInt(1, 2),
        };
    } catch (error: any) {
        console.error("Error in generateLuckyBallPrediction:", error);
        return {
            number: "0",
            message: `Error generating prediction: ${error.message || error}`
        };
    }
}