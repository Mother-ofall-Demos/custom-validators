import type { VAT_COUNTRIES } from '../enums/vat-countries.enum.ts';

/** Union of inventory country codes; membership does not imply checksum support. */
export type VatCountry = keyof typeof VAT_COUNTRIES;
