const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Checks a hyphenated UUID's implemented format, version and variant fields.
 *
 * Requires 36 characters in the ASCII hexadecimal 8-4-4-4-12 layout. The third
 * group must start with 1–5 and the fourth with 8, 9, a or b; letters are accepted
 * in either case. Other version/variant fields and the nil UUID are rejected.
 * Does not trim whitespace, remove braces, accept a urn:uuid: prefix or normalize
 * Unicode. Version-specific payload rules, generation quality, uniqueness and
 * existence of an associated resource are not checked.
 *
 * Runtime type validation is not performed: RegExp.test implicitly converts
 * non-string inputs to strings, so matching string-like objects or arrays can pass.
 *
 * @param uuid - UUID string with ASCII hyphens and hexadecimal characters.
 * @returns True when the supported format and fields match; otherwise, false.
 * @throws {TypeError} If a runtime input is a Symbol or cannot be converted to a string.
 * @throws If a runtime input's user-defined string conversion throws.
 *
 * @example
 * ```ts
 * isValidUuid('12345678-1234-4234-8234-123456789abc'); // true
 * isValidUuid('12345678-1234-4234-A234-123456789ABC'); // true
 * isValidUuid('12345678-1234-7234-8234-123456789abc'); // false (version 7)
 * isValidUuid('12345678-1234-4234-C234-123456789abc'); // false (variant field)
 * isValidUuid('00000000-0000-0000-0000-000000000000'); // false (nil UUID)
 * isValidUuid(' 12345678-1234-4234-8234-123456789abc '); // false (whitespace)
 * ```
 */
export function isValidUuid(uuid: string): boolean {
    return UUID_REGEX.test(uuid);
}
