
export interface Question {
  text: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: number; // 1 to 15
}

export interface GameState {
  currentLevel: number; // 0 to 14
  score: number;
  isGameOver: boolean;
  hasWon: boolean;
  usedLifelines: {
    fiftyFifty: boolean;
    phoneFriend: boolean;
    askAudience: boolean;
  };
  removedOptions: number[]; // Indices of options removed by 50:50
  selectedAnswer: number | null;
  status: 'playing' | 'checking' | 'next_level' | 'idle';
}

export const PRIZES = [
  "100", "200", "300", "500", "1,000",
  "2,000", "4,000", "8,000", "16,000", "32,000",
  "64,000", "125,000", "250,000", "500,000", "1,000,000"
];

export const SAFE_LEVELS = [4, 9, 14]; // Indices 4 (1,000) and 9 (32,000)
