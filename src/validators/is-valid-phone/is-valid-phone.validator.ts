/**
 * Checks the implemented phone-number string format.
 *
 * Requires 2–15 ASCII digits, optionally preceded by a single ASCII plus sign.
 * The first digit must be 1–9, including after a plus sign; later digits may be
 * zero. The plus sign does not count toward the digit limit. The entire input
 * must match, without spaces, separators, parentheses, extensions or line breaks.
 *
 * Does not trim whitespace, normalize Unicode, convert international dialing
 * prefixes or modify the input string. Country calling codes, national numbering
 * plans, allocation, number existence, ownership and reachability are not checked.
 * Passing checks the implemented shape only, without establishing that the number is dialable.
 *
 * Runtime type validation is not performed. RegExp.test implicitly converts
 * runtime inputs to strings, so matching numbers, boxed strings and string-like
 * objects can pass. Values whose converted strings do not match return false.
 *
 * @param phone - Phone-number text with an optional leading plus and 2–15 ASCII digits.
 * @returns True when the complete string after runtime conversion matches the
 * supported format; otherwise, false, including for an empty string.
 * @throws {TypeError} If a runtime input is a Symbol or cannot be converted to a string.
 * @throws If custom input string-conversion hooks throw; their errors propagate unchanged.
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
 * isValidPhone(' +12025550123 '); // false (no trimming)
 * isValidPhone('+１２０２５５５０１２３'); // false (non-ASCII digits)
 * isValidPhone(''); // false
 * ```
 */
export function isValidPhone(phone: string): boolean {
    const phoneRegex = /^\+?[1-9]\d{1,14}$/;
    return phoneRegex.test(phone);
}
