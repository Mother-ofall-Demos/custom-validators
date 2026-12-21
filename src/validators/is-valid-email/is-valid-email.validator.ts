import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
/**
 * Searches text for a match to the implemented ASCII email pattern.
 *
 * Applies the existing ASCII email-like pattern with global and multiline flags after trimming.
 * The pattern is anchored only at a line ending, so unsupported prefixes and other lines can be
 * ignored. Local-part and domain lengths, dot/hyphen placement and full address syntax receive
 * no additional checks. This retains the existing substring-search behavior without IDNA
 * conversion, mailbox existence, ownership or deliverability verification.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param email - Text to search using the implemented ASCII email pattern.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidEmail('user@example.com'); // true
 * isValidEmail('first.last_01@example-domain.co'); // true
 * isValidEmail('prefix: user@example.com'); // true (no start anchor)
 * isValidEmail('name+tag@example.com'); // true (matches tag@example.com)
 * isValidEmail('user@example.com\nnot-an-email'); // true (a matching line is sufficient)
 * isValidEmail('user..name@-example..com'); // true (dot/hyphen positions are unchecked)
 * isValidEmail('user@example.c'); // false (suffix requires at least two letters)
 * isValidEmail('user@example.123'); // false (suffix requires ASCII letters)
 * isValidEmail('user@localhost'); // false (dot and suffix required)
 * isValidEmail('user@example.com '); // true (surrounding whitespace is trimmed)
 * isValidEmail('user@bücher.de'); // false (Unicode domain is not converted)
 * isValidEmail(''); // false
 * ```
 */
export function isValidEmail(email: string): boolean {
    const normalizedEmail = normalizeString(email);
    if (normalizedEmail === null) {
        return false;
    }

    const emailRegExp = new RegExp(/[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,50}$/gm);
    return emailRegExp.test(normalizedEmail);
}
