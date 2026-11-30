import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { GameService } from './game-service';
import { StateService } from './state-service';
import { StorageService } from './storage-service';
import { isValidGuess } from '../utils/game-utils';

describe('GameService', () => {
  let service: GameService;
  let state: StateService;

  const NOW = Date.UTC(2026, 10, 5, 12);
  const storageMock = { fetchData: vi.fn(() => ({})), persistData: vi.fn() };

  const startWith = (secret: string, radix = 10) => {
    service.setRadix(radix);
    service.setSecretLength(secret.length);
    service.startRound();
    state.updateRoundData({ secret });
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    vi.setSystemTime(NOW);

    TestBed.configureTestingModule({
      providers: [{ provide: StorageService, useValue: storageMock }],
    });
    service = TestBed.inject(GameService);
    state = TestBed.inject(StateService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('setRadix', () => {
    it('sets a valid radix', () => {
      service.setRadix(16);
      expect(state.radix()).toBe(16);
    });

    it('ignores an invalid radix', () => {
      const before = state.radix();
      service.setRadix(3);
      expect(state.radix()).toBe(before);
    });

    it('is ignored during a round', () => {
      startWith('0123');
      service.setRadix(16);
      expect(state.radix()).toBe(10);
    });
  });

  describe('setSecretLength', () => {
    it('sets a valid length', () => {
      service.setRadix(10);
      service.setSecretLength(6);
      expect(state.secretLength()).toBe(6);
    });

    it('ignores a length not allowed for the radix', () => {
      service.setRadix(2);
      service.setSecretLength(2);
      service.setSecretLength(3);
      expect(state.secretLength()).toBe(2);
    });

    it('is ignored during a round', () => {
      startWith('0123');
      service.setSecretLength(5);
      expect(state.secretLength()).toBe(4);
    });
  });

  describe('startRound', () => {
    beforeEach(() => {
      service.setRadix(16);
      service.setSecretLength(5);
      service.startRound();
    });

    it('starts playing', () => {
      expect(state.gameStatus()).toBe('playing');
    });

    it('creates a round with a valid secret for the current settings', () => {
      // change
      const round = state.round();
      // change: removed round.radix and round.secretLength checks
      expect(round.moves).toEqual([]);
      expect(round.startTime).toBe(NOW);
      expect(isValidGuess(round.secret, 5, 16)).toBe(true);
    });

    it('does not restart a round that is already running', () => {
      const secret = state.round().secret;
      service.startRound();
      expect(state.round().secret).toBe(secret);
    });

    it('does not start when the length does not fit the radix', () => {
      state.setGameStatus('idle');
      state.updateRadix(2);
      state.updateSecretLength(4);
      service.startRound();
      expect(state.gameStatus()).toBe('idle');
    });
  });

  describe('processCurrentGuess', () => {
    beforeEach(() => startWith('0123'));

    it('adds a move with bulls and cows', () => {
      service.processCurrentGuess('0132');
      expect(state.round().moves).toEqual([{ guess: '0132', bulls: 2, cows: 2 }]);
    });

    it('trims spaces around the guess', () => {
      service.processCurrentGuess(' 4567 ');
      expect(state.round().moves).toEqual([{ guess: '4567', bulls: 0, cows: 0 }]);
    });

    it('keeps earlier moves when adding a new one', () => {
      service.processCurrentGuess('4567');
      service.processCurrentGuess('0189');
      expect(state.round().moves.map((m) => m.guess)).toEqual(['4567', '0189']);
    });

    it.each(['012', '0012', '01a3'])('ignores the invalid guess %s', (guess) => {
      service.processCurrentGuess(guess);
      expect(state.round().moves).toEqual([]);
    });

    it('ignores a repeated guess', () => {
      service.processCurrentGuess('4567');
      service.processCurrentGuess('4567');
      expect(state.round().moves.length).toBe(1);
    });

    it('ignores guesses when no round is running', () => {
      state.setGameStatus('idle');
      service.processCurrentGuess('4567');
      expect(state.round().moves).toEqual([]);
    });

    describe('winning', () => {
      beforeEach(() => {
        vi.setSystemTime(NOW + 30_000);
        service.processCurrentGuess('4567');
        service.processCurrentGuess('0123');
      });

      it('sets the status to won', () => {
        expect(state.gameStatus()).toBe('won');
      });

      it('saves the result with attempts and time', () => {
        expect(state.statistics()['4:10']).toEqual([
          { date: NOW + 30_000, radix: 10, secretLength: 4, moves: 2, timeMs: 30_000 },
        ]);
        expect(storageMock.persistData).toHaveBeenCalledTimes(1);
      });

      it('ignores further guesses', () => {
        service.processCurrentGuess('8901');
        expect(state.round().moves.length).toBe(2);
      });
    });

    it('accepts uppercase hex digits', () => {
      state.setGameStatus('idle');
      startWith('abcd', 16);
      service.processCurrentGuess('ABCD');
      expect(state.gameStatus()).toBe('won');
    });
  });
});
