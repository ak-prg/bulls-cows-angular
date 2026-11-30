import { TOP_LENGTH } from '../constants/constants';
import { CategoryKey, RoundStat, StatsByCategory } from '../models/game.model';

export function getTop10(stats: readonly RoundStat[]): RoundStat[] {
  return [...stats].sort((a, b) => a.moves - b.moves || a.timeMs - b.timeMs).slice(0, TOP_LENGTH);
}

export function getCategoryKey(secretLength: number, radix: number): CategoryKey {
  return `${secretLength}:${radix}`;
}

export function addStat(stats: StatsByCategory, newStat: RoundStat): StatsByCategory {
  const key = getCategoryKey(newStat.secretLength, newStat.radix);
  const updatedList = getTop10([...(stats[key] ?? []), newStat]);
  return { ...stats, [key]: updatedList };
}
