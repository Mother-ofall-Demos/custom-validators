const E164_REGEX = /^\+?[1-9]\d{1,14}$/;

/**
 * Checks whether a phone number matches the supported E.164-style format.
 *
 * Requires 2–15 ASCII digits with an optional leading `+`. The first digit must
 * be `1`–`9`. The plus sign is excluded from the digit count. The expression
 * matches the entire string as supplied, so whitespace, separators, extensions,
 * and non-ASCII digits cause the match to fail.
 *
 * The check covers syntax only. Country calling code assignment, national
 * numbering rules, number allocation, existence, ownership and reachability are outside its scope.
 * At runtime, `RegExp.test` converts non-string arguments to strings, so a
 * matching number or string-like object can pass.
 *
 * @param value - Phone number string with an optional leading `+`.
 * @returns True if the full string matches the format. Otherwise, false.
 * @throws {TypeError} If a runtime argument is a Symbol or cannot be converted to a string.
 * @throws Any error raised by a custom string conversion hook.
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
    return E164_REGEX.test(value);
}
