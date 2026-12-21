import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';

const E164_REGEX = /^\+?[1-9]\d{1,14}$/;

/**
 * Checks whether a phone number matches the supported E.164-style format.
 *
 * Requires 2–15 ASCII digits after trimming, optionally preceded by +, with a first digit from 1
 * to 9. Interior whitespace, separators, extensions and non-ASCII digits fail. Does not check
 * calling-code assignment, national rules, allocation, existence, ownership or reachability.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param value - Phone number string with an optional leading `+`.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidE164('+12025550123'); // true
 * isValidE164('12025550123'); // true
 * isValidE164('10'); // true (minimum digit count)
 * isValidE164('+123456789012345'); // true (maximum digit count)
 * isValidE164('+1'); // false (only one digit)
 * isValidE164('+0123456789'); // false (leading zero)
 * isValidE164('+1234567890123456'); // false (16 digits)
 * isValidE164('+1 202 555 0123'); // false (spaces)
 * isValidE164(''); // false
 * ```
 */
export function isValidE164(value: string): boolean {
    const normalizedValue = normalizeString(value);
    if (normalizedValue === null) {
        return false;
    }

    return E164_REGEX.test(normalizedValue);
}
