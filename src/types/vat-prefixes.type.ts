import type { VAT_PREFIXES } from '../enums/vat-prefixes.enum.ts';

/** Union of recognized, case-sensitive prefixes, including the three-letter CHE. */
export type VatPrefix = keyof typeof VAT_PREFIXES;
