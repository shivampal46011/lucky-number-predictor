export interface ExtractResult {
  frequency: number;
  totalDraws: number;
  recentWins: Array<{ game: string; date: string }>;
}

export interface PredictionResult {
  number: number;
  frequency: number;
  probability: number;
  recent5wins: Array<{ game: string; date: string }>;
  message: string;
}