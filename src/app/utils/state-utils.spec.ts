import { describe, it, expect } from 'vitest';
import { getTop10 } from './state-utils';
import { RoundStat } from '../models/game.model';

const stat = (moves: number, timeMs: number): RoundStat => ({
  date: 0,
  radix: 10,
  secretLength: 4,
  moves,
  timeMs,
});

describe('getTop10', () => {
  it('returns an empty array for no stats', () => {
    expect(getTop10([])).toEqual([]);
  });

  it('sorts by moves ascending', () => {
    const result = getTop10([stat(9, 100), stat(3, 100), stat(5, 100)]);
    expect(result.map((s) => s.moves)).toEqual([3, 5, 9]);
  });

  it('breaks ties by time ascending', () => {
    const result = getTop10([stat(5, 3000), stat(5, 1000), stat(5, 2000)]);
    expect(result.map((s) => s.timeMs)).toEqual([1000, 2000, 3000]);
  });

  it.each([
    [
      [stat(6, 1000), stat(5, 9000)],
      [5, 6],
    ],
    [
      [stat(5, 9000), stat(6, 1000)],
      [5, 6],
    ],
    [
      [stat(5, 9000), stat(6, 1000), stat(4, 5000)],
      [4, 5, 6],
    ],
    [
      [stat(7, 1000), stat(5, 9000), stat(6, 500)],
      [5, 6, 7],
    ],
  ])('prefers fewer moves over shorter time (case %#)', (input, expected) => {
    expect(getTop10(input).map((s) => s.moves)).toEqual(expected);
  });

  it('keeps only the best 10', () => {
    const stats = Array.from({ length: 15 }, (_, i) => stat(15 - i, 1000));
    const result = getTop10(stats);
    expect(result).toHaveLength(10);
    expect(result.map((s) => s.moves)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it('returns all when fewer than 10', () => {
    expect(getTop10([stat(1, 1), stat(2, 2)])).toHaveLength(2);
  });

  it('does not mutate the input array', () => {
    const input = Object.freeze([stat(9, 1), stat(1, 1)]);
    const result = getTop10(input);
    expect(input.map((s) => s.moves)).toEqual([9, 1]);
    expect(result).not.toBe(input);
  });
});
