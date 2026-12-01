import type { VAT_COUNTRY_ALGORITHMS } from '../enums/vat-country-algorithms.enum.ts';

/** Union of known inventory countries; arbitrary string keys are not accepted. */
export type VatCountryAlgorithm = keyof typeof VAT_COUNTRY_ALGORITHMS;
