import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
import { decimalModulus } from '../../utilities/decimal-modulus/decimal-modulus.utility.ts';

/**
 * Checks whole-number divisibility by 11 using the shared decimal modulus utility.
 *
 * Delegates to decimalModulus(input, 11) after trimming and requires remainder zero. Requires
 * nonempty ASCII decimal digits; zero and all-zero strings pass. Leading zeros and arbitrary
 * lengths are preserved without whole-number conversion. Interior whitespace, separators,
 * letters and Unicode digits fail. This is unweighted whole-number divisibility; weighted
 * schemes, X controls and hybrid MOD 11,10 are separate. Does not establish identifier structure
 * or issuance.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param input - Complete nonempty ASCII decimal integer string to check.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidMod11('11'); // true
 * isValidMod11('00022'); // true (leading zeros)
 * isValidMod11('121'); // true
 * isValidMod11('0'); // true
 * isValidMod11('12'); // false (remainder one)
 * isValidMod11('22X'); // false (X is not supported)
 * isValidMod11('22 '); // true (surrounding whitespace is trimmed)
 * isValidMod11(''); // false
 * ```
 */
export function isValidMod11(input: string): boolean {
    const normalizedInput = normalizeString(input);
    if (normalizedInput === null) {
        return false;
    }

    return decimalModulus(normalizedInput, 11) === 0;
}
