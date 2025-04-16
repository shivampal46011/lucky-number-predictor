import { runPythonScript } from "./python";

export async function getNumberDetailsFromPython(
  game: string,
  number: string
): Promise<{ frequency: number; recentWins: any[] } | null> {
  console.log(`Requesting details for number: ${number}, game: ${game}`);
  try {
    // Call Python script to get frequency and recent wins.  Modify extract.py to take game as arg
    const detailsOutput = await runPythonScript("extract.py", [game, number]); // Pass game as arg

    if (!detailsOutput) {
      console.warn(
        `Details script produced no output for number ${number}, game ${game}.`
      );
      return null;
    }

    console.log(`Details output for ${number}, game ${game}:`, detailsOutput);

    const result = JSON.parse(detailsOutput);

    if (
      result &&
      typeof result.frequency === "number" &&
      Array.isArray(result.recentWins)
    ) {
      console.log(
        `Details received for ${number}, game ${game}: Frequency=${result.frequency}, RecentWins=${result.recentWins.length}`
      );
      return { frequency: result.frequency, recentWins: result.recentWins };
    } else {
      console.error(
        `Invalid details JSON structure for ${number}, game ${game}:`,
        result
      );
      return null;
    }
  } catch (error) {
    console.error(
      `Error getting or parsing details for ${number}, game ${game}:`,
      error
    );
    return null;
  }
}


function getNumbersFromHistoricalData(
  historicalData: any[],
  type: "threeBall" | "fourBall"
): string[] {
  // Make sure historicalData is an array, otherwise return an empty array
  if (!Array.isArray(historicalData)) {
    console.warn("historicalData is not an array, returning an empty array.");
    return [];
  }
  //Safeguard, ensuring that it won't crash if is empty

  if (!historicalData[0]) return [];

  const data = historicalData[0];

  //Safeguard, ensuring it won't crash if is empty
  if (!data.threeBallFrequencies || !data.fourBallFrequencies) return [];

  const frequencies =
    type === "threeBall" ? data.threeBallFrequencies : data.fourBallFrequencies;

  //Safeguard, ensuring it won't crash if is empty
  if (!Array.isArray(frequencies)) return [];
  return frequencies.map((fb) => String(fb.number));
}

export { getNumbersFromHistoricalData };
