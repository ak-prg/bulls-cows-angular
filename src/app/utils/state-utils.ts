import { RoundStat } from '../models/game.model';

export function getTop10(stats: readonly RoundStat[]) {
  return [...stats].sort((a, b) => a.moves - b.moves || a.timeMs - b.timeMs).slice(0, 10);
}
