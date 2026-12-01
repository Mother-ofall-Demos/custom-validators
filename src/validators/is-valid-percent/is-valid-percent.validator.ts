import type { PercentOptions } from '../../enums/percent-options.type.ts';

/**
 * Checks a finite numeric percentage against configurable range bounds.
 *
 * Defaults to 0–100 with both endpoints included. Fractions and signed zero are
 * supported. Custom finite bounds may extend below 0 or above 100; min must not
 * exceed max. Equal bounds accept only that value when both endpoints are inclusive.
 * Omitted or undefined option fields use their defaults. Inputs and options are
 * not mutated. Non-number values, NaN, infinities, malformed option fields, and
 * null, array, or non-object runtime options return false without coercion.
 *
 * Comparisons use JavaScript numbers as represented, without rounding, tolerance,
 * string parsing, percent-sign removal, or scaling (0.5 means 0.5%, not 50%).
 * Floating-point precision may already have been lost before this check.
 *
 * @param value - Numeric percentage to validate.
 * @param options - Optional min/max bounds and independent minInclusive/maxInclusive flags.
 * @returns `true` when the finite number satisfies both configured bounds;
 * otherwise, `false`, including for invalid ranges or unsupported runtime inputs.
 * @throws If reading an option property invokes a getter or proxy that throws.
 *
 * @example
 * ```ts
 * isValidPercentage(25.5); // true
 * isValidPercentage(100); // true
 * isValidPercentage(101); // false
 * isValidPercentage(0, { minInclusive: false }); // false
 * isValidPercentage(0.5, { max: 1, maxInclusive: false }); // true
 * isValidPercentage(-25, { min: -50, max: 50 }); // true
 * isValidPercentage(50, { min: 100, max: 0 }); // false
 * ```
 */
export function isValidPercentage(value: number, options: PercentOptions = {}): boolean {
    if (
        !Number.isFinite(value) ||
        typeof options !== 'object' ||
        options === null ||
        Array.isArray(options)
    ) {
        return false;
    }

    const { min = 0, max = 100, minInclusive = true, maxInclusive = true } = options;

    if (
        !Number.isFinite(min) ||
        !Number.isFinite(max) ||
        min > max ||
        typeof minInclusive !== 'boolean' ||
        typeof maxInclusive !== 'boolean'
    ) {
        return false;
    }

    return (
        (minInclusive ? value >= min : value > min) && (maxInclusive ? value <= max : value < max)
    );
}
