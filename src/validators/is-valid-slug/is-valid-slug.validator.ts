/** Every character a slug may contain: ASCII letters in either case, digits and hyphen-minus. */
const SLUG_ALPHABET = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-';

/**
 * Checks whether a string contains only URL slug characters.
 *
 * Accepts nonempty strings made solely of ASCII letters in either case, ASCII digits
 * and hyphen-minus (`-`). Hyphen placement is not checked: leading, trailing and
 * consecutive hyphens pass, as do hyphen-only values such as `-`. Uppercase letters
 * are allowed, and there is no length limit.
 *
 * Underscores, dots, slashes, whitespace, percent-encoded octets, non-ASCII letters
 * and digits, Unicode dashes, invisible characters, emoji and lone surrogates fail.
 * No trimming, case folding, transliteration, Unicode normalization or coercion is
 * performed. Empty strings and non-string runtime inputs return false without calling
 * conversion hooks, and the input is unchanged.
 *
 * This checks the character set only. It does not generate a slug from a title or
 * check uniqueness, reserved words, or whether a matching route or resource exists.
 *
 * @param slug - Candidate slug, without surrounding slashes or the rest of a URL.
 * @returns `true` when the slug is nonempty and every character is an ASCII letter,
 * digit or hyphen-minus; otherwise, `false`, including for non-string runtime inputs.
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
    if (!slug || typeof slug !== 'string') {
        return false;
    }

    for (const char of slug) {
        if (!SLUG_ALPHABET.includes(char)) {
            return false;
        }
    }

    return true;
}
