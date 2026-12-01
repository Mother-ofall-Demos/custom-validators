/** A documented national format profile; matching never confirms issuance or active status. */
export type PassportNumberFormat = Readonly<{
    pattern: RegExp;
    scope: string;
    sourceKind: 'authority' | 'reference' | 'mixed';
    sources: readonly string[];
}>;
