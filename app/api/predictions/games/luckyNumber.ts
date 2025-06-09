// luckyNumber.ts
import { runPythonScript } from "../python";
import { ExtractResult, PredictionResult } from "./types";

interface LuckyNumberInput {
  luckyNumber: number;
}

export async function generateLuckyNumberPrediction(
  input: LuckyNumberInput
): Promise<PredictionResult> {
  try {
    const { luckyNumber } = input;

    // Call the updated Python extractor
    const detailsOutput = await runPythonScript("extract.py", [
      "lucky_number",
      String(luckyNumber),
    ]);
    const luckyNumberDetails: ExtractResult = JSON.parse(detailsOutput);

    const { frequency, totalDraws, recentWins } = luckyNumberDetails;

    // Compute win probability as an integer percentage
    const probability =
      totalDraws > 0 ? Math.round((frequency / totalDraws) * 100) : 0;

    return {
      number: luckyNumber,
      frequency,
      probability,
      recent5wins: recentWins,
      message:
        frequency > 0
          ? "This number has appeared in past draws."
          : "This number has not appeared in past draws.",
    };
  } catch (error: any) {
    console.error("Error in generateLuckyNumberPrediction:", error);
    return {
      number: input.luckyNumber,
      frequency: 0,
      probability: 0,
      recent5wins: [],
      message: `Error generating prediction: ${error.message || error}`,
    };
  }
}
