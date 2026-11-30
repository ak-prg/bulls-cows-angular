import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { StateService } from './state-service';
import { StorageService } from './storage-service';
import { DEFAULT_BASE, DEFAULT_LENGTH, EMPTY_ROUND } from '../constants/constants';
import { Move, RoundStat, StatsByCategory } from '../models/game.model';

describe('StateService', () => {
  let service: StateService;

  const NOW = Date.UTC(2026, 10, 5, 12);

  const stat = (moves: number, timeMs: number, secretLength = 4, radix = 10): RoundStat => ({
    date: 1,
    radix,
    secretLength,
    moves,
    timeMs,
  });

  const moves = (count: number): Move[] =>
    Array.from({ length: count }, (_, i) => ({ guess: String(i), bulls: 0, cows: 0 }));

  let stored: StatsByCategory;
  const storageMock = {
    fetchData: vi.fn(() => stored),
    persistData: vi.fn(),
  };

  const create = () => {
    TestBed.configureTestingModule({
      providers: [{ provide: StorageService, useValue: storageMock }],
    });
    service = TestBed.inject(StateService);
  };

  const playRound = (moveCount: number, durationMs: number, secretLength = 4, radix = 10) => {
    service.updateRadix(radix); // change
    service.updateSecretLength(secretLength); // change
    service.updateRoundData({
      // change: removed radix and secretLength
      secret: '0123',
      moves: moves(moveCount),
      startTime: NOW - durationMs,
    });
    service.finishRound();
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
    stored = { '2:2': [stat(1, 4_000, 2, 2)] };
    create();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('initial state', () => {
    it('starts idle with an empty round and default settings', () => {
      expect(service.gameStatus()).toBe('idle');
      expect(service.round()).toEqual(EMPTY_ROUND);
      expect(service.radix()).toBe(DEFAULT_BASE);
      expect(service.secretLength()).toBe(DEFAULT_LENGTH);
    });

    it('loads the statistics from storage', () => {
      expect(storageMock.fetchData).toHaveBeenCalledTimes(1);
      expect(service.statistics()).toEqual(stored);
    });
  });

  describe('setters', () => {
    it('updates radix, length and status', () => {
      service.updateRadix(16);
      service.updateSecretLength(6);
      service.setGameStatus('playing');
      expect(service.radix()).toBe(16);
      expect(service.secretLength()).toBe(6);
      expect(service.gameStatus()).toBe('playing');
    });

    it('merges round data into a new object without mutating the old one', () => {
      const before = service.round();
      service.updateRoundData({ secret: 'abcd' });
      const after = service.round();

      expect(after).not.toBe(before);
      expect(after.secret).toBe('abcd');
      expect(after.startTime).toBe(before.startTime); // change
      expect(before.secret).toBe(EMPTY_ROUND.secret);
    });
  });

  describe('finishRound', () => {
    it('saves a record built from the round under its category', () => {
      playRound(3, 65_000);
      expect(service.statistics()['4:10']).toEqual([
        { date: NOW, radix: 10, secretLength: 4, moves: 3, timeMs: 65_000 },
      ]);
    });

    it('persists the updated statistics', () => {
      playRound(3, 65_000);
      expect(storageMock.persistData).toHaveBeenCalledWith(service.statistics());
    });

    it('keeps other categories unchanged', () => {
      playRound(3, 65_000);
      expect(service.statistics()['2:2']).toEqual(stored['2:2']);
    });

    it('sorts records by attempts, then by time', () => {
      playRound(5, 10_000);
      playRound(3, 40_000);
      playRound(3, 20_000);
      const list = service.statistics()['4:10'] ?? [];
      expect(list.map((r) => [r.moves, r.timeMs])).toEqual([
        [3, 20_000],
        [3, 40_000],
        [5, 10_000],
      ]);
    });

    it('keeps only the best 10 records per category', () => {
      for (let i = 1; i <= 12; i++) playRound(i, 1_000);
      const list = service.statistics()['4:10'] ?? [];
      expect(list.length).toBe(10);
      expect(list.map((r) => r.moves)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    });

    it('does not mutate the previous statistics object', () => {
      const before = service.statistics();
      playRound(3, 65_000);
      expect(service.statistics()).not.toBe(before);
      expect(before['4:10']).toBeUndefined();
    });
  });
});
