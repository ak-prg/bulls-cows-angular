import { describe, it, expect } from 'vitest';
import {
  validateRadixInput,
  validateLengthSecret,
  generateSecret,
  evaluateGuess,
  getSecretMapFromCache,
  isValidGuess,
  isGuessLengthOk,
  areDigitsUnique,
  areDigitsAllowed,
  createDigitValidator,
  isGuessRepeated,
  countPossibleSecrets,
} from './game-utils';
import { Move } from '../models/game.model';

// Deterministic random sources
const always = (value: number) => () => value;
const sequence = (values: number[]) => {
  let i = 0;
  return () => values[i++ % values.length];
};
const seeded = (seed: number) => {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
};

describe('validateRadixInput', () => {
  it.each([2, 8, 10, 16])('accepts %i', (radix) => {
    expect(validateRadixInput(radix)).toBe(true);
  });

  it.each([0, 1, 3, 9, 12, 17, -10, 10.5])('rejects %s', (radix) => {
    expect(validateRadixInput(radix)).toBe(false);
  });
});

describe('validateLengthSecret', () => {
  it('allows only length 2 for binary', () => {
    expect(validateLengthSecret(2, 2)).toBe(true);
    expect(validateLengthSecret(3, 2)).toBe(false);
    expect(validateLengthSecret(6, 2)).toBe(false);
  });

  it.each([
    [2, 8],
    [6, 8],
    [2, 10],
    [6, 10],
    [2, 16],
    [6, 16],
  ])('accepts length %i for base %i', (length, base) => {
    expect(validateLengthSecret(length, base)).toBe(true);
  });

  it.each([
    [1, 10],
    [7, 10],
    [0, 16],
  ])('rejects out-of-range length %i for base %i', (length, base) => {
    expect(validateLengthSecret(length, base)).toBe(false);
  });

  it('rejects non-integer length', () => {
    expect(validateLengthSecret(2.5, 10)).toBe(false);
    expect(validateLengthSecret(NaN, 10)).toBe(false);
  });
});

describe('generateSecret', () => {
  it('returns a predictable result with a deterministic random', () => {
    expect(generateSecret(4, 10, always(0))).toBe('3210');
    expect(generateSecret(3, 10, always(0.999))).toBe('789');
  });

  it('returns the same result for the same random sequence', () => {
    const a = generateSecret(4, 16, sequence([0.1, 0.7, 0.3, 0.9]));
    const b = generateSecret(4, 16, sequence([0.1, 0.7, 0.3, 0.9]));
    expect(a).toBe(b);
  });

  it('can start with zero (leading zero kept in string)', () => {
    const secret = generateSecret(1, 10, always(0));
    expect(secret).toBe('0');
    expect(typeof secret).toBe('string');
  });

  it('uses only digits of the given base', () => {
    expect(generateSecret(2, 2, always(0.999))).toBe('01');
    expect(generateSecret(2, 16, always(0.999))).toBe('ef');
  });

  it.each([
    [2, 2],
    [4, 8],
    [6, 10],
    [6, 16],
  ])('length %i, base %i: correct length, unique, valid digits', (length, base) => {
    const random = seeded(length * 100 + base);
    for (let n = 0; n < 50; n++) {
      const secret = generateSecret(length, base, random);
      expect(secret).toHaveLength(length);
      expect(new Set(secret).size).toBe(length);
      expect(isValidGuess(secret, length, base)).toBe(true);
    }
  });

  it('uses Math.random by default', () => {
    const secret = generateSecret(4, 10);
    expect(isValidGuess(secret, 4, 10)).toBe(true);
  });
});

describe('evaluateGuess', () => {
  it.each([
    ['1234', '1234', 4, 0],
    ['1234', '4321', 0, 4],
    ['1234', '1243', 2, 2],
    ['1234', '5678', 0, 0],
    ['1234', '1567', 1, 0],
    ['1234', '5123', 0, 3],
    ['0123', '0123', 4, 0],
    ['01', '10', 0, 2],
  ])('secret %s, guess %s → %i bulls, %i cows', (secret, guess, bulls, cows) => {
    expect(evaluateGuess(secret, guess)).toEqual({ bulls, cows });
  });

  it('treats hex digits case-insensitively', () => {
    expect(evaluateGuess('abcd', 'ABCD')).toEqual({ bulls: 4, cows: 0 });
    expect(evaluateGuess('abcd', 'DCBA')).toEqual({ bulls: 0, cows: 4 });
  });

  it('returns a new object each call', () => {
    const first = evaluateGuess('1234', '1234');
    const second = evaluateGuess('1234', '1234');
    expect(first).not.toBe(second);
  });
});

describe('getSecretMapFromCache', () => {
  it('maps each digit to its position', () => {
    const map = getSecretMapFromCache('abc');
    expect(map.get('a')).toBe(0);
    expect(map.get('b')).toBe(1);
    expect(map.get('c')).toBe(2);
    expect(map.get('d')).toBeUndefined();
  });

  it('returns the cached map for the same secret', () => {
    const first = getSecretMapFromCache('5678');
    const second = getSecretMapFromCache('5678');
    expect(second).toBe(first);
  });

  it('returns different maps for different secrets', () => {
    expect(getSecretMapFromCache('12')).not.toBe(getSecretMapFromCache('21'));
  });
});

describe('isValidGuess', () => {
  it.each([
    ['0123', 4, 10],
    ['9876', 4, 10],
    ['01', 2, 2],
    ['1237', 4, 8],
    ['abcd', 4, 16],
    ['aBcD', 4, 16],
    ['f0e1d2', 6, 16],
  ])('accepts %s (length %i, base %i)', (guess, length, base) => {
    expect(isValidGuess(guess, length, base)).toBe(true);
  });

  it.each([
    ['123', 4, 10],
    ['12345', 4, 10],
    ['', 2, 10],
  ])('rejects wrong length: %s (length %i, base %i)', (guess, length, base) => {
    expect(isValidGuess(guess, length, base)).toBe(false);
  });

  it.each([
    ['1123', 4, 10],
    ['00', 2, 2],
    ['aA12', 4, 16],
  ])('rejects repeated digits: %s', (guess, length, base) => {
    expect(isValidGuess(guess, length, base)).toBe(false);
  });

  it.each([
    ['12a3', 4, 10],
    ['1238', 4, 8],
    ['02', 2, 2],
    ['ag', 2, 16],
    ['1 23', 4, 10],
  ])('rejects invalid digits: %s (base %i)', (guess, length, base) => {
    expect(isValidGuess(guess, length, base)).toBe(false);
  });
});

describe('isGuessLengthOk', () => {
  it.each([
    ['12', 2],
    ['1234', 4],
    ['f0e1d2', 6],
  ])('accepts %s for length %i', (guess, length) => {
    expect(isGuessLengthOk(guess, length)).toBe(true);
  });

  it.each([
    ['123', 4],
    ['12345', 4],
    ['', 2],
  ])('rejects %s for length %i', (guess, length) => {
    expect(isGuessLengthOk(guess, length)).toBe(false);
  });
});

describe('areDigitsUnique', () => {
  it.each(['0123', 'abcd', 'f0e1d2', '01'])('accepts %s', (guess) => {
    expect(areDigitsUnique(guess)).toBe(true);
  });

  it.each(['1123', '00', 'abca'])('rejects %s', (guess) => {
    expect(areDigitsUnique(guess)).toBe(false);
  });

  it('treats upper and lower case as the same digit', () => {
    expect(areDigitsUnique('aA12')).toBe(false);
    expect(areDigitsUnique('Ab12')).toBe(true);
  });

  it('accepts an empty string', () => {
    expect(areDigitsUnique('')).toBe(true);
  });
});

describe('areDigitsAllowed', () => {
  it.each([
    [2, '01'],
    [8, '1237'],
    [10, '9876'],
    [16, 'aBcD'],
  ])('base %i accepts %s', (base, guess) => {
    expect(areDigitsAllowed(guess, base)).toBe(true);
  });

  it.each([
    [2, '02'],
    [8, '1238'],
    [10, '12a3'],
    [16, 'ag'],
    [10, '1 23'],
  ])('base %i rejects %s', (base, guess) => {
    expect(areDigitsAllowed(guess, base)).toBe(false);
  });

  it('accepts an empty string (length is checked separately)', () => {
    expect(areDigitsAllowed('', 10)).toBe(true);
  });
});

describe('createDigitValidator', () => {
  it('returns a predicate function', () => {
    expect(typeof createDigitValidator(10)).toBe('function');
  });

  it.each([
    [2, '01', '29a'],
    [8, '01234567', '89a'],
    [10, '0123456789', 'af'],
    [16, '0123456789abcdefABCDEF', 'gGz'],
  ])('base %i accepts "%s" and rejects "%s"', (base, valid, invalid) => {
    const isDigit = createDigitValidator(base);
    [...valid].forEach((char) => expect(isDigit(char)).toBe(true));
    [...invalid].forEach((char) => expect(isDigit(char)).toBe(false));
  });

  it('rejects empty string and multi-character input', () => {
    const isDigit = createDigitValidator(16);
    expect(isDigit('')).toBe(false);
    expect(isDigit('ab')).toBe(false);
  });

  it('works as a callback for array methods', () => {
    const isOctal = createDigitValidator(8);
    expect([...'0127'].every(isOctal)).toBe(true);
    expect([...'0128'].filter(isOctal)).toEqual(['0', '1', '2']);
  });
});

describe('isGuessRepeated', () => {
  const moves: readonly Readonly<Move>[] = Object.freeze([
    Object.freeze({ guess: '123', bulls: 1, cows: 0 }),
    Object.freeze({ guess: 'abc', bulls: 0, cows: 1 }),
  ]);

  it('detects a guess already in history', () => {
    expect(isGuessRepeated('123', moves)).toBe(true);
  });

  it('is case-insensitive', () => {
    expect(isGuessRepeated('ABC', moves)).toBe(true);
  });

  it('returns false for a new guess', () => {
    expect(isGuessRepeated('321', moves)).toBe(false);
  });

  it('returns false for empty history', () => {
    expect(isGuessRepeated('123', [])).toBe(false);
  });

  it('does not mutate history', () => {
    expect(() => isGuessRepeated('999', moves)).not.toThrow();
    expect(moves).toHaveLength(2);
  });
});

describe('countPossibleSecrets', () => {
  const factorial = (n: number): number => (n <= 1 ? 1 : n * factorial(n - 1));

  it('returns 1 for length 0 (base case)', () => {
    expect(countPossibleSecrets(0, 10)).toBe(1);
  });

  it.each([
    [1, 10, 10],
    [2, 2, 2],
    [3, 8, 336],
    [4, 10, 5040],
    [6, 16, 5765760],
  ])('length %i, base %i → %i', (length, base, expected) => {
    expect(countPossibleSecrets(length, base)).toBe(expected);
  });

  it.each([
    [2, 8],
    [5, 10],
    [6, 10],
    [3, 16],
  ])('matches base! / (base - length)! for length %i, base %i', (length, base) => {
    expect(countPossibleSecrets(length, base)).toBe(factorial(base) / factorial(base - length));
  });

  it('returns the same value on repeated calls', () => {
    const first = countPossibleSecrets(5, 16);
    const second = countPossibleSecrets(5, 16);
    expect(second).toBe(first);
  });
});
