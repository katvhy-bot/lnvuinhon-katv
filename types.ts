export interface PracticeWord {
  word: string;
  startsWith: 'L' | 'N';
  difficulty: number;
}

export type Difficulty = 'easy' | 'hard';

export type GameMode = 'system' | 'user_permanent' | 'user_temporary';

export interface ScoreRecord {
  id: string;
  playerName: string;
  correct: number;
  total: number;
  difficulty: Difficulty;
  timestamp: number;
  duration: number; // in seconds
}