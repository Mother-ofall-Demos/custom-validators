import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
/** Every character a slug may contain: ASCII letters in either case, digits and hyphen-minus. */
const SLUG_ALPHABET = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-';

/**
 * Checks whether a string contains only URL slug characters.
 *
 * Requires nonempty ASCII letters in either case, digits and hyphen-minus after trimming. Hyphen
 * placement is unchecked, so leading, trailing, repeated and hyphen-only inputs pass without a
 * length cap. Interior whitespace, Unicode, transliteration and percent-encoded forms are
 * unsupported. Does not check uniqueness, reserved words or route availability.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param slug - Candidate slug, without surrounding slashes or the rest of a URL.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidSlug('hello-world'); // true
 * isValidSlug('Hello-World-2024'); // true (uppercase is allowed)
 * isValidSlug('-leading--and-trailing-'); // true (hyphen placement is not checked)
 * isValidSlug('-'); // true
 * isValidSlug('hello_world'); // false (underscore)
 * isValidSlug('hello world'); // false (space)
 * isValidSlug('hello%20world'); // false (percent-encoded octet)
 * isValidSlug('café'); // false (non-ASCII letter)
 * isValidSlug('hello–world'); // false (en dash)
 * isValidSlug(''); // false
 * ```
 */
export function isValidSlug(slug: string): boolean {
    const normalizedSlug = normalizeString(slug);
    if (normalizedSlug === null) {
        return false;
    }

    if (!normalizedSlug) {
        return false;
    }

    for (const char of normalizedSlug) {
        if (!SLUG_ALPHABET.includes(char)) {
            return false;
        }
    }

    return true;
}
