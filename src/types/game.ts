export type GameMode = '4' | '5' | '6' | 'daily';

export interface GuessEvaluation {
  exact: number;       // Correct number and correct position (Grün/Schwarz)
  numberOnly: number;  // Correct number, wrong position (Gelb/Weiß)
}

export interface GuessAttempt {
  guess: number[];
  evaluation: GuessEvaluation;
  timestamp: number;
}

export type GameStatus = 'PLAYING' | 'WON' | 'LOST';

export type DigitMark = 'confirmed' | 'eliminated' | 'neutral';

export interface GameHistoryItem {
  id: string;
  date: string;
  mode: GameMode;
  codeLength: number;
  secretCode: number[];
  attemptsCount: number;
  maxAttempts: number;
  timeSeconds: number;
  won: boolean;
  guesses: GuessAttempt[];
  dailyDate?: string;
}

export interface ModeStats {
  played: number;
  won: number;
  currentStreak: number;
  maxStreak: number;
  bestAttempts: number;
  bestTimeSeconds: number;
  totalAttempts: number;
  distribution: Record<number, number>; // attempts count -> win count
}

export interface PlayerStats {
  totalPlayed: number;
  totalWon: number;
  overallStreak: number;
  maxOverallStreak: number;
  modes: {
    '4': ModeStats;
    '5': ModeStats;
    '6': ModeStats;
    'daily': ModeStats;
  };
}

export interface LeaderboardItem {
  id: string;
  playerName: string;
  mode: GameMode;
  codeLength: number;
  attempts: number;
  maxAttempts: number;
  timeSeconds: number;
  timestamp: number;
  dateStr: string;
  dailyDate?: string;
  won: boolean;
}

export interface DailyChallengeInfo {
  dateStr: string;
  codeLength: number;
  maxAttempts: number;
  code?: number[];
  leaderboard: LeaderboardItem[];
}
