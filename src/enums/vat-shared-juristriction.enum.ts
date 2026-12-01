import type { VatCountry } from './vat-countries.enum.ts';

/** Shared national checks; these relationships do not introduce IM or MC VAT prefixes. */
export const VAT_SHARED_JURISDICTIONS = {
    IM: 'GB',
    MC: 'FR',
} as const satisfies Partial<Record<VatCountry, VatCountry>>;

/** Jurisdictions whose selected VAT scheme is shared with another inventory country. */
export type VatSharedJurisdiction = keyof typeof VAT_SHARED_JURISDICTIONS;
