export const DisplayFormat = {
  Decimal: 'Decimal',
  Hexadecimal: 'Hexadecimal',
  Binary: 'Binary'
} as const;
export type DisplayFormat = typeof DisplayFormat[keyof typeof DisplayFormat];
