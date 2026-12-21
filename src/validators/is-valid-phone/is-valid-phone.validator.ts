import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
/**
 * Checks the implemented phone-number string format.
 *
 * Requires 2–15 ASCII digits after trimming, with optional leading + and a first digit from 1 to
 * 9. Interior whitespace, hyphens, parentheses, extensions and Unicode digits fail. Does not
 * convert international dialling prefixes or check calling codes, national rules, allocation,
 * number existence, ownership or reachability.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param phone - Phone-number text with an optional leading plus and 2–15 ASCII digits.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidPhone('+12025550123'); // true (format only)
 * isValidPhone('12025550123'); // true (plus is optional)
 * isValidPhone('10'); // true (minimum digit count; no country rules)
 * isValidPhone('+123456789012345'); // true (maximum of 15 digits)
 * isValidPhone('1'); // false (only one digit)
 * isValidPhone('+1'); // false (only one digit)
 * isValidPhone('0123456789'); // false (leading zero)
 * isValidPhone('+0123456789'); // false (leading zero after plus)
 * isValidPhone('+1234567890123456'); // false (16 digits)
 * isValidPhone('+1 202 555 0123'); // false (spaces are not removed)
 * isValidPhone('+1-202-555-0123'); // false (hyphens are not removed)
 * isValidPhone(' +12025550123 '); // true (surrounding whitespace is trimmed)
 * isValidPhone('+１２０２５５５０１２３'); // false (non-ASCII digits)
 * isValidPhone(''); // false
 * ```
 */
export function isValidPhone(phone: string): boolean {
    const normalizedPhone = normalizeString(phone);
    if (normalizedPhone === null) {
        return false;
    }

    const phoneRegex = /^\+?[1-9]\d{1,14}$/;
    return phoneRegex.test(normalizedPhone);
}
