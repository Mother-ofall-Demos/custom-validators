const BASE64URL_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const NON_BASE64URL_CHARACTER = /[^A-Za-z0-9_-]/;

/**
 * Checks the canonical unpadded base64url representation of a byte sequence.
 *
 * Accepts the ASCII URL-safe alphabet, with zero unused bits in the last character and no
 * whitespace, padding, or normalization. The empty string represents zero bytes.
 *
 * @param value - Candidate base64url string. Callers must supply a string.
 * @returns `true` for a canonical encoding, otherwise `false`.
 *
 * @example
 * ```ts
 * isCanonicalBase64Url('-_8'); // true
 * isCanonicalBase64Url('-_9'); // false (nonzero unused bits)
 * isCanonicalBase64Url('-_8='); // false (padding)
 * ```
 */
export function isCanonicalBase64Url(value: string): boolean {
    const remainder = value.length % 4;
    if (remainder === 1 || NON_BASE64URL_CHARACTER.test(value)) {
        return false;
    }
    if (remainder === 0) {
        return true;
    }

    // Two final characters leave four unused bits. Three characters leave two unused bits.
    const lastSextet = BASE64URL_ALPHABET.indexOf(value.slice(-1));
    return lastSextet % (remainder === 2 ? 16 : 4) === 0;
}

/**
 * Parses a UTF-8 JSON object encoded as canonical unpadded base64url.
 *
 * Rejects invalid encoding, malformed UTF-8, and a leading UTF-8 byte order mark. JSON.parse
 * uses the last occurrence of a duplicate member. Arrays and scalar JSON values fail.
 *
 * @param value - Candidate base64url string. Callers must supply a string.
 * @returns The decoded JSON object, or `undefined` if the encoding or object is invalid.
 *
 * @example
 * ```ts
 * parseBase64UrlJsonObject('e30'); // {}
 * parseBase64UrlJsonObject('W10'); // undefined (JSON array)
 * ```
 */
export function parseBase64UrlJsonObject(value: string): Record<string, unknown> | undefined {
    if (!isCanonicalBase64Url(value)) {
        return undefined;
    }

    try {
        const binary = atob(value.replaceAll('-', '+').replaceAll('_', '/'));
        const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
        // Keep any byte order mark in the text so JSON.parse rejects it.
        const json = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
        const parsed: Record<string, unknown> | unknown[] | string | number | boolean | null =
            JSON.parse(json);

        return parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed)
            ? parsed
            : undefined;
    } catch {
        return undefined;
    }
}
