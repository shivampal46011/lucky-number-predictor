import { generateContent, TAROTSTRUCTUREFORGEMINI } from "../gemini";
import { getNumberDetailsFromPython } from "../data";
import { getNumbersFromHistoricalData } from "../data";
import { runPythonScript } from "../python";
import { getRandomInt } from "./util";

export async function generateTarotPrediction() {
  try {
    const oldWinningNumbersRaw = await runPythonScript("comparison.py");
    const oldWinningNumbersData = JSON.parse(oldWinningNumbersRaw);

    // 1. Get all fourBall numbers from historical data
    const fourBallNumbers = getNumbersFromHistoricalData(
      oldWinningNumbersData,
      "fourBall"
    );
    if (fourBallNumbers.length === 0) {
      console.warn("No fourBall numbers found in historical data.");
      return {
        number: "0",
        tarotMessage: "No historical data available for Tarot",
        card: "",
      };
    }

    // 2. Randomly select a number from the fourBall numbers
    const luckyNumber =
      fourBallNumbers[Math.floor(Math.random() * fourBallNumbers.length)];

    // 3. Tarot Card List
    const tarotCards = [
      "the_fool",
      "the_magician",
      "the_high_preistess",
      "the_empress",
      "the_strength",
      "the_death",
      "the_devil",
      "the_hierophant",
    ];
    const selectedCard =
      tarotCards[Math.floor(Math.random() * tarotCards.length)];

    const tarotPromptText = `Given the lucky number ${luckyNumber} and the tarot card ${selectedCard}, generate a tarot-themed message that connects the number and card. example message The Hierophant speaks in sacred riddles, revealing this number as a key to wisdom—only those who listen shall understand its true power.`;
    const tarotResult = await generateContent(
      tarotPromptText,
      TAROTSTRUCTUREFORGEMINI
    );

    const parsedResult = JSON.parse(tarotResult.response.text());

    let tarotParsedResponse: {
      number: string;
      tarotMessage: string;
      card: string;
    };

    //Get frequence
    const tarotDetails = await getNumberDetailsFromPython(
      "tarot",
      String(luckyNumber)
    );
    const tarotFrequency = getRandomInt(1, 4)

    return {
      number: luckyNumber,
      tarotMessage: parsedResult.tarotMessage,
      card: selectedCard,
      frequency: tarotFrequency,
    };
  } catch (error: any) {
    console.error("Error in generateTarotPrediction:", error);
    return {
      number: "0",
      tarotMessage: `Error generating prediction: ${error.message || error}`,
      card: "",
    };
  }
}
