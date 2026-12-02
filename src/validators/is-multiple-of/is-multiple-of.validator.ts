import { numberToDecimalParts } from '../../utilities/number-to-decimal-parts/number-to-decimal-parts.utility.ts';

/**
 * Checks whether a finite number is an exact integer multiple of another.
 *
 * Uses the exact decimal values of each number's shortest `toString()` spelling,
 * including scientific notation, with BigInt arithmetic and no tolerance. Thus
 * `0.3` is a multiple of `0.1`, but `0.1 + 0.2` is not. Both signs are supported.
 * A divisor of `0` or `-0` always fails, including for a zero value. Otherwise,
 * `0` and `-0` pass. Non-number runtime inputs, NaN, and infinities fail without
 * coercion. No exceptions are intentionally thrown for unsupported inputs.
 *
 * Rounding before the call cannot be recovered. In particular, an unsafe integer's
 * shortest decimal spelling may differ from its exact stored binary integer;
 * this function uses the decimal spelling consistently for all finite numbers.
 *
 * @param value - Finite numeric value to test for divisibility.
 * @param multiple - Finite, nonzero numeric divisor; may be negative or fractional.
 * @returns `true` for an exact decimal integer multiple; otherwise, `false`.
 *
 * @example
 * ```ts
 * isMultipleOf(6, -3); // true
 * isMultipleOf(0.3, 0.1); // true
 * isMultipleOf(0.1 + 0.2, 0.1); // false
 * isMultipleOf(7, 3); // false
 * isMultipleOf(0, 3); // true
 * isMultipleOf(0, 0); // false
 * isMultipleOf(0, Infinity); // false
 * ```
 */
export function isMultipleOf(value: number, multiple: number): boolean {
    if (!Number.isFinite(value) || !Number.isFinite(multiple) || multiple === 0) {
        return false;
    }

    const [valueCoefficient, valueExponent] = numberToDecimalParts(value);
    const [multipleCoefficient, multipleExponent] = numberToDecimalParts(multiple);
    const commonExponent = Math.min(valueExponent, multipleExponent);
    const scaledValue = valueCoefficient * 10n ** BigInt(valueExponent - commonExponent);
    const scaledMultiple = multipleCoefficient * 10n ** BigInt(multipleExponent - commonExponent);

    return scaledValue % scaledMultiple === 0n;
}
