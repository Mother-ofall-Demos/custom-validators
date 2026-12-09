import type { DecimalPrecisionOptions } from '../../types/decimal-precision-options.type.ts';
import { numberToDecimalParts } from '../../utilities/number-to-decimal-parts/number-to-decimal-parts.utility.ts';

/**
 * Checks that a finite number has at most the configured integer and fraction digits.
 *
 * Digits are counted from the number's shortest `toString()` spelling, decomposed into an
 * exact decimal coefficient and exponent, so scientific notation such as `1e-7` (seven
 * fraction digits) and `1e+21` (22 integer digits) is counted correctly. There is no
 * scaling, remainder or tolerance: `1.005` has three fraction digits even though
 * `1.005 * 1000` is `1004.9999999999999`, and `0.1` has one even though its stored binary
 * value has 55. The sign is not counted. Leading zeros are not significant, so `0.5` has
 * no integer digits and `0` and `-0` have no digits at all, passing every limit.
 *
 * Omitted or undefined limits are unlimited, as is Infinity. Other limits must be
 * non-negative safe integers; `-0` is accepted as zero. A SQL `NUMERIC(p, s)` column
 * corresponds to `maxIntegerDigits: p - s` and `maxFractionDigits: s`. Inputs and options
 * are not mutated. Non-number values, NaN, infinities, malformed limits, and null, array or
 * non-object runtime options return false without coercion.
 *
 * Rounding before the call is not repaired: `0.1 + 0.2` arrives as `0.30000000000000004`
 * with 17 fraction digits, so round values first if needed. All finite magnitudes are
 * supported, but the decimal spelling of a large number can differ from its exact binary
 * value: `1e23` counts 24 integer digits although its stored integer has 23.
 *
 * @param value - Finite number whose decimal digits are counted.
 * @param options - Maximum integer and fraction digit counts; omitted fields are unlimited.
 * @returns `true` when both digit counts are within their limits; otherwise, `false`,
 * including for malformed options and unsupported runtime inputs.
 * @throws If reading an option property invokes a getter or proxy that throws.
 *
 * @example
 * ```ts
 * hasValidDecimalPrecision(999.99, { maxIntegerDigits: 3, maxFractionDigits: 2 }); // true
 * hasValidDecimalPrecision(1000, { maxIntegerDigits: 3, maxFractionDigits: 2 }); // false
 * hasValidDecimalPrecision(1.005, { maxFractionDigits: 3 }); // true
 * hasValidDecimalPrecision(0.07, { maxFractionDigits: 2 }); // true
 * hasValidDecimalPrecision(1e-7, { maxFractionDigits: 6 }); // false
 * hasValidDecimalPrecision(0.5, { maxIntegerDigits: 0 }); // true
 * hasValidDecimalPrecision(0.1 + 0.2, { maxFractionDigits: 2 }); // false
 * hasValidDecimalPrecision(NaN, {}); // false
 * ```
 */
export function hasValidDecimalPrecision(value: number, options: DecimalPrecisionOptions): boolean {
    if (
        !Number.isFinite(value) ||
        typeof options !== 'object' ||
        options === null ||
        Array.isArray(options)
    ) {
        return false;
    }

    const { maxIntegerDigits = Infinity, maxFractionDigits = Infinity } = options;

    if (
        ![maxIntegerDigits, maxFractionDigits].every(
            (limit) => limit === Infinity || (Number.isSafeInteger(limit) && limit >= 0)
        )
    ) {
        return false;
    }

    // Zero has no significant digits; its coefficient would otherwise count as one digit.
    if (value === 0) {
        return true;
    }

    // The shortest spelling's coefficient never ends in zero when the exponent is negative,
    // so the negated exponent is the exact fraction digit count. Digits plus exponent give
    // the position of the decimal point, and therefore the integer digit count.
    const [coefficient, exponent] = numberToDecimalParts(Math.abs(value));
    const integerDigits = Math.max(0, coefficient.toString().length + exponent);
    const fractionDigits = Math.max(0, -exponent);

    return integerDigits <= maxIntegerDigits && fractionDigits <= maxFractionDigits;
}
