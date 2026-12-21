import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
/**
 * Matches characters from the standard base64 alphabet followed by at most two `=` padding
 * characters. The caller also requires a length that is a multiple of four; together these
 * accept exactly whole 4-character quanta, the last of which may end in `=` or `==`.
 */
const BASE64_REGEX = /^[0-9a-zA-Z+/]*={0,2}$/;

/**
 * Checks whether a string is padded base64 text in the standard RFC 4648 alphabet.
 *
 * Checks padded RFC 4648 section 4 base64 using ASCII letters, digits, + and / in whole
 * four-character quanta, with = or == only at the end. The empty string, including trimmed
 * whitespace-only input, passes as zero bytes. Interior whitespace, unpadded forms, base64url
 * and data: prefixes fail. Nonzero padding bits pass; nothing is decoded. The length check stays
 * outside the regular expression to avoid stack overflow on large strings.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param value - Candidate base64 text, without line breaks or a `data:` URL prefix.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidBase64('Zm9vYmFy'); // true
 * isValidBase64('Zm9vYg=='); // true
 * isValidBase64(''); // true (zero bytes)
 * isValidBase64('Zm9vYg'); // false (padding is required)
 * isValidBase64('Zm9v-_8='); // false (URL-safe alphabet)
 * isValidBase64('Zm9v\nYmFy'); // false (line break)
 * isValidBase64('Zm9v=YmF'); // false (padding before the end)
 * ```
 */
export function isValidBase64(value: string): boolean {
    const normalizedValue = normalizeString(value);
    if (normalizedValue === null) {
        return false;
    }

    // Checking the length separately keeps the pattern to a single-character loop. Repeating
    // a 4-character group in the pattern needs regex stack space for each quantum and throws
    // a RangeError for inputs of a few million characters.
    return normalizedValue.length % 4 === 0 && BASE64_REGEX.test(normalizedValue);
}
