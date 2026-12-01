import type { CURRENCY_CODES } from '../enums/currency-codes.enum.ts';

/** Union of uppercase currency codes in the bundled inventory. */
export type CurrencyCode = (typeof CURRENCY_CODES)[number];
