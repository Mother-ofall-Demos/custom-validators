import type { VatCountry } from './vat-countries.enum.ts';

/** Recognized identifier prefixes; ISO country codes alone do not authorize prefixes. */
export const VAT_PREFIXES = {
    AT: 'AT',
    BE: 'BE',
    BG: 'BG',
    CHE: 'CH',
    CY: 'CY',
    CZ: 'CZ',
    DE: 'DE',
    DK: 'DK',
    EE: 'EE',
    EL: 'GR',
    ES: 'ES',
    FI: 'FI',
    FR: 'FR',
    GB: 'GB',
    HR: 'HR',
    HU: 'HU',
    IE: 'IE',
    IT: 'IT',
    LT: 'LT',
    LU: 'LU',
    LV: 'LV',
    MT: 'MT',
    NL: 'NL',
    NO: 'NO',
    PL: 'PL',
    PT: 'PT',
    RO: 'RO',
    SE: 'SE',
    SI: 'SI',
    SK: 'SK',
    XI: 'GB',
} as const satisfies Record<string, VatCountry>;

/** Union of recognized, case-sensitive prefixes, including the three-letter CHE. */
export type VatPrefix = keyof typeof VAT_PREFIXES;
