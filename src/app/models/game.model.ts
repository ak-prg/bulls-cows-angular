export interface Round {
  radix: number;
  secretLength: number;
  secret: string;
  moves: readonly Readonly<Move>[];
  startTime: number;
}

export interface MoveResult {
  bulls: number;
  cows: number;
}

export interface Move extends MoveResult {
  guess: string;
}

export interface RoundStat {
  date: number;
  radix: number;
  secretLength: number;
  moves: number;
  timeMs: number;
}

export type CategoryKey = `${number}:${number}`;

export type StatsByCategory = Record<CategoryKey, RoundStat[]>;

export type GameStatus = 'idle' | 'playing' | 'won';
