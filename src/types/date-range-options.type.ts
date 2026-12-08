/**
 * Date bounds and endpoint inclusion rules for isValidDateRange.
 *
 * Bounds accept a valid Date or a string accepted by isValidIsoDate. A date-only string
 * means midnight UTC at the start of that day.
 */
export type DateRangeOptions = {
    /** Lower bound; omitted or undefined leaves the range open below. */
    readonly min?: string | Date;
    /** Upper bound; omitted or undefined leaves the range open above. */
    readonly max?: string | Date;
    /** Whether the lower bound itself is accepted, defaulting to true. */
    readonly minInclusive?: boolean;
    /** Whether the upper bound itself is accepted, defaulting to true. */
    readonly maxInclusive?: boolean;
};
