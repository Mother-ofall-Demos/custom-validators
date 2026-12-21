import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
import { luhnChecksum } from '../../utilities/luhn/luhn.utility.ts';

/**
 * Checks a nonempty ASCII decimal string using the shared Luhn checksum.
 *
 * Delegates to the shared decimal luhnChecksum after trimming. Requires nonempty ASCII digits of
 * any length, including the final control digit; zero and all-zero strings pass. Leading zeros
 * and arbitrary lengths are supported without whole-number conversion. Interior whitespace,
 * separators and Unicode digits fail. Checks mathematical consistency without
 * identifier-specific structure or issuance checks; generalized alphabet utilities remain
 * internal.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param input - Complete nonempty ASCII digit string including its check digit.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidLuhn('79927398713'); // true
 * isValidLuhn('378282246310005'); // true (no fixed digit count)
 * isValidLuhn('00079927398713'); // true (leading zeros)
 * isValidLuhn('0'); // true (single zero)
 * isValidLuhn('0000'); // true (synthetic checksum example)
 * isValidLuhn('79927398714'); // false (checksum)
 * isValidLuhn('7992 7398 713'); // false (spaces are not removed)
 * isValidLuhn('7992739871a'); // false (nondecimal character)
 * isValidLuhn(''); // false
 * ```
 */
export function isValidLuhn(input: string): boolean {
    const normalizedInput = normalizeString(input);
    if (normalizedInput === null) {
        return false;
    }

    return luhnChecksum(normalizedInput) === 0;
}
