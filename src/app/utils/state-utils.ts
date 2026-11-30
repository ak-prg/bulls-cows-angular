import { TOP_LENGTH } from '../constants/constants';
import { CategoryKey, RoundStat } from '../models/game.model';

export function getTop10(stats: readonly RoundStat[]): RoundStat[] {
  return [...stats].sort((a, b) => a.moves - b.moves || a.timeMs - b.timeMs).slice(0, TOP_LENGTH);
}

export function getCategoryKey(secretLength: number, radix: number): CategoryKey {
  return `${secretLength}:${radix}`;
}
