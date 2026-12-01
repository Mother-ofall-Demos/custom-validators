/** Numeric percentage range and endpoint inclusion rules for isValidPercentage. */
export type PercentOptions = {
    /** Finite lower bound, defaulting to 0; may be negative. */
    readonly min?: number;
    /** Finite upper bound, defaulting to 100; must be at least min. */
    readonly max?: number;
    /** Whether the lower bound is accepted, defaulting to true. */
    readonly minInclusive?: boolean;
    /** Whether the upper bound is accepted, defaulting to true. */
    readonly maxInclusive?: boolean;
};
