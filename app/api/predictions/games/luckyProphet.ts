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

        // 2. Randomly select a number from the fourBall numbers
        const luckyNumber = fourBallNumbers[Math.floor(Math.random() * fourBallNumbers.length)];


        const luckyProphetPromptText = `Based on the user's dream ${dream}, name ${fullName}, and date of birth ${dob}, use numerology and some astrology to generate a numerological message to describe the lucky number ${luckyNumber}. An example numerology message is: "On the night of 16th October 1996, a rare cosmic alignment occurred, where the moon passed through the constellation of Leo while Jupiter and Venus stood in perfect harmony. This alignment opened a portal, revealing a hidden path to greatness."`;
        const luckyProphetResult = await generateContent(luckyProphetPromptText, LUCKYPROPHETSTRUCTUREFORGEMINI);

        const parsedResult = JSON.parse(luckyProphetResult.response.text());

        const luckyProphetDetails = await getNumberDetailsFromPython("lucky_prophet", String(luckyNumber));
        const luckyProphetFrequency = getRandomInt(1, 4)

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