import type { VAT_SHARED_JURISDICTIONS } from '../enums/vat-shared-juristriction.enum.ts';

/** Jurisdictions whose selected VAT scheme is shared with another inventory country. */
export type VatSharedJurisdiction = keyof typeof VAT_SHARED_JURISDICTIONS;
