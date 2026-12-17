/**
 * Searches text for a match to the implemented ASCII email pattern.
 *
 * A match has a nonempty local part containing ASCII letters, digits, dots,
 * underscores or hyphens, followed by @ and a nonempty domain portion containing
 * ASCII letters, digits, dots or hyphens. It ends with a dot and 2–50 ASCII
 * letters. Letters are accepted in either case.
 *
 * The pattern has no start anchor and uses multiline mode: a matching suffix at
 * the end of any line is sufficient. Earlier text, unsupported local-part
 * prefixes and other lines can therefore be ignored. Input is not trimmed or
 * Unicode-normalized. Dot/hyphen placement and local-part, domain-label and
 * overall lengths receive no additional checks. Complete email-address syntax,
 * domain registration, mailbox existence, ownership and deliverability are not verified.
 *
 * Runtime type validation is not performed. RegExp.test applies string
 * conversion, so matching boxed strings, arrays and custom objects can pass.
 * The input is not modified; each call uses a fresh regular expression, without
 * sharing its global search state across calls.
 *
 * @param email - Text to search using the implemented ASCII email pattern.
 * @returns True if a matching substring ends at the end of any line or the
 * converted input; otherwise, false, including for an empty string.
 * @throws {TypeError} If a runtime input is a Symbol or cannot be converted to a string.
 * @throws If custom input string-conversion hooks throw; their errors propagate unchanged.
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
 * isValidEmail('user@example.com '); // false (trailing space is not removed)
 * isValidEmail('user@bücher.de'); // false (Unicode domain is not converted)
 * isValidEmail(''); // false
 * ```
 */
export function isValidEmail(email: string): boolean {
    const emailRegExp = new RegExp(/[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,50}$/gm);
    return emailRegExp.test(email);
}
