/**
 * Maximum digit counts for hasValidDecimalPrecision.
 *
 * Counts use a number's shortest decimal spelling. Omitted or undefined fields are unlimited.
 * A SQL `NUMERIC(precision, scale)` column corresponds to
 * `{ maxIntegerDigits: precision - scale, maxFractionDigits: scale }`.
 */
export type DecimalPrecisionOptions = {
    /**
     * Maximum digits before the decimal point; a non-negative safe integer or Infinity
     * (the default). Leading zeros are not counted, so 0.5 has no integer digits.
     */
    readonly maxIntegerDigits?: number;
    /**
     * Maximum digits after the decimal point; a non-negative safe integer or Infinity
     * (the default). Trailing zeros never appear in a number's shortest spelling.
     */
    readonly maxFractionDigits?: number;
};
