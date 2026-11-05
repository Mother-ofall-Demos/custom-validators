export const VAT_SHARED_JURISDICTIONS = {
    IM: 'GB',
    MC: 'FR',
} as const;

export type VatSharedJurisdiction = keyof typeof VAT_SHARED_JURISDICTIONS;
