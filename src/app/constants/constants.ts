export const DIGITS = '0123456789abcdef';
export const LOC_STOR_KEY = 'bulls-and-cows';

export const DEFAULT_BASE = 10;
export const DEFAULT_LENGTH = 4;

export const EMPTY_ROUND = {
  radix: DEFAULT_BASE,
  secretLength: DEFAULT_LENGTH,
  secret: '0123',
  moves: [],
  startTime: 0,
};

export const LENGTH_OPTIONS = [2, 3, 4, 5, 6];

export const BASE_OPTIONS = [
  { name: 'bin', radix: 2 },
  { name: 'oct', radix: 8 },
  { name: 'dec', radix: 10 },
  { name: 'hex', radix: 16 },
];

export const TOP_LENGTH = 10;
