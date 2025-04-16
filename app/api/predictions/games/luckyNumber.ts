import { getNumberDetailsFromPython, getNumbersFromHistoricalData } from "../data";
import { runPythonScript } from "../python";

interface LuckyNumberInput {
    luckyNumber: number;
}

export async function generateLuckyNumberPrediction(input: LuckyNumberInput) {
    try {
        const { luckyNumber } = input;
        const luckyNumberDetails = await getNumberDetailsFromPython("lucky_number", String(luckyNumber));
        const luckyNumberFrequency = luckyNumberDetails ? luckyNumberDetails.frequency : 0;

        const oldWinningNumbersRaw = await runPythonScript('comparison.py');
        const oldWinningNumbersData = JSON.parse(oldWinningNumbersRaw);

        // 1. Calculate Win Probability (Percentage)
        let winProbability = 0;
        if (oldWinningNumbersData && oldWinningNumbersData.length > 0) {
            // Filter the winning numbers to only include three ball numbers
            const threeBallWinningNumbers = oldWinningNumbersData[0].threeBallFrequencies;

            const totalThreeBallNumbers = threeBallWinningNumbers.length;

            if (totalThreeBallNumbers > 0) {
                // Calculate the number of times the lucky number appears
                const luckyNumberCount = threeBallWinningNumbers.filter((num: any) => num.number === String(luckyNumber)).length;

                // Calculate the win probability
                winProbability = (luckyNumberCount / totalThreeBallNumbers) * 100;
            }
        }

        // Extract Recent 5 Wins
        const detailsOutput = await runPythonScript("extract_threeball.py", [String(luckyNumber)]);

        const result = JSON.parse(detailsOutput);
        const recent5wins = result ? result.recentWins : [];

        return {
            number: luckyNumber,
            frequency: luckyNumberFrequency,
            probability: Math.round(winProbability),
            recent5wins: recent5wins,
            message: luckyNumberFrequency > 0 ? "This number has appeared in past draws." : "This number has not appeared in past draws."
        };
    } catch (error: any) {
        console.error("Error in generateLuckyNumberPrediction:", error);
        return {
            number: "0",
            frequency: 0,
            probability: "0.00%",
            message: `Error generating prediction: ${error.message || error}`,
            recent5wins: [],
        };
    }
}