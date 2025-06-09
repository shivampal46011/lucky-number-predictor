import { generateContent, LUCKYBALLSTRUCTUREFORGEMINI } from "../gemini";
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

        const luckyBallPromptText = await prisma?.prompt.findUnique({
            where: {
                game: "lucky_ball"
            }
        })
        const luckyBallResult = await generateContent(`
            user prompt :- ${luckyBallPromptText?.prompt || ""} & NOTE if user has asked you pick a lucky number use this ${luckyNumber} as lucky number and rest follow the prompt for message
            `, LUCKYBALLSTRUCTUREFORGEMINI);


        const luckyBallDetails = await getNumberDetailsFromPython("lucky_ball", String(luckyNumber));
        console.log(luckyBallDetails, "LUcky ball details")
        const luckyBallFrequency = luckyBallDetails ? luckyBallDetails.frequency : 0;

        const parsedResult = JSON.parse(luckyBallResult.response.text());


        return {
            number: luckyNumber,
            message: parsedResult.message,
            frequency: luckyBallFrequency,
        };
    } catch (error: any) {
        console.error("Error in generateLuckyBallPrediction:", error);
        return {
            number: "0",
            message: `Error generating prediction: ${error.message || error}`
        };
    }
}