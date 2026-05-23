export const CHARACTERS = ['Juno', 'Felix', 'Jasper', 'Marvin', 'Mylo'] as const;

export type CharacterName = typeof CHARACTERS[number];

export const BASE_PATH = '/models';

export const DEFAULT_POSITIONS: [number, number, number][] = [
  [5, 0, 0],
  [-2, 0, 0],
  [0, 0, 0],
  [2, 0, 0],
  [4, 0, 0],
];
