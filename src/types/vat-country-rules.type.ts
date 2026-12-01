/** A verified national identifier scheme; this alone does not authorize a VAT prefix. */
export type VatCountryRule = {
    readonly format: RegExp;
    readonly checksum: (input: string) => boolean;
};

/** Explicit distinction between implemented mathematics and an unavailable local check. */
export type VatValidationStrategy =
    | { readonly status: 'verified'; readonly rule: VatCountryRule }
    | { readonly status: 'unverified' };
