import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Checks a hyphenated UUID's implemented format, version and variant fields.
 *
 * Requires the 8-4-4-4-12 ASCII hexadecimal representation after trimming, accepting either
 * case, versions 1–5 and the RFC variant nibble 8, 9, A or B. Nil UUIDs, versions 6–8, braces,
 * URN prefixes, compact forms and interior whitespace are unsupported. Leading zeros are
 * preserved. Checks the supported format without uniqueness, randomness, issuance or existence
 * checks.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param uuid - UUID string with ASCII hyphens and hexadecimal characters.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidUuid('12345678-1234-4234-8234-123456789abc'); // true
 * isValidUuid('12345678-1234-4234-A234-123456789ABC'); // true
 * isValidUuid('12345678-1234-7234-8234-123456789abc'); // false (version 7)
 * isValidUuid('12345678-1234-4234-C234-123456789abc'); // false (variant field)
 * isValidUuid('00000000-0000-0000-0000-000000000000'); // false (nil UUID)
 * isValidUuid(' 12345678-1234-4234-8234-123456789abc '); // true (surrounding whitespace is trimmed)
 * ```
 */
export function isValidUuid(uuid: string): boolean {
    const normalizedUuid = normalizeString(uuid);
    if (normalizedUuid === null) {
        return false;
    }

    return UUID_REGEX.test(normalizedUuid);
}
