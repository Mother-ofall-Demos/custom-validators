import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
import { urlHostnameChecks } from '../../utilities/url-hostname-checks/url-hostname-checks.utility.ts';

const ABSOLUTE_WEB_URL_REGEX = /^https?:\/\/[^/?#]/i;
// eslint-disable-next-line no-control-regex -- URL validation explicitly rejects C0/C1 controls.
const INVALID_URL_CHARACTER_REGEX = /[\s\u0000-\u001f\u007f-\u009f\\<>"`{}|^\uD800-\uDFFF]/u;
const INVALID_PERCENT_ESCAPE_REGEX = /%(?![0-9a-f]{2})/i;

/**
 * Checks an absolute HTTP or HTTPS URL's syntax and hostname structure offline.
 *
 * Accepts absolute HTTP(S) URLs with explicit :// and a nonempty host after trimming.
 * Credentials, ports, paths, queries and fragments are supported. Rejects interior raw
 * whitespace, C0/C1 controls, backslashes, forbidden ASCII punctuation, lone surrogates and
 * malformed percent escapes. Native WHATWG parsing handles IDNA, IP syntax, ports and
 * normalization, including legacy IPv4 forms. DNS-style host labels are checked after IDNA
 * conversion, permitting single-label hosts and a final root dot without a TLD allowlist.
 * Relative URLs, other schemes and IPv6 zones fail. Does not establish registration,
 * reachability, ownership, content safety or canonical spelling.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param url - Absolute HTTP(S) URL string, without unescaped whitespace.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidUrl('https://example.com/path?q=hello%20world#section'); // true
 * isValidUrl('http://localhost:3000'); // true
 * isValidUrl('https://[2001:db8::1]:8443/'); // true
 * isValidUrl('https://bücher.de/'); // true
 * isValidUrl('example.com'); // false (scheme required)
 * isValidUrl('https://example.com/%zz'); // false (malformed escape)
 * isValidUrl('https://example.com:65536'); // false (port out of range)
 * isValidUrl(' https://example.com '); // true (surrounding whitespace is trimmed)
 * ```
 */
export function isValidUrl(url: string): boolean {
    const normalizedUrl = normalizeString(url);
    if (normalizedUrl === null) {
        return false;
    }

    if (
        !ABSOLUTE_WEB_URL_REGEX.test(normalizedUrl) ||
        INVALID_URL_CHARACTER_REGEX.test(normalizedUrl) ||
        INVALID_PERCENT_ESCAPE_REGEX.test(normalizedUrl)
    ) {
        return false;
    }

    try {
        const parsed = new URL(normalizedUrl);
        // Successful HTTP(S) parsing has already validated bracketed IPv6 hosts.
        return parsed.hostname.startsWith('[') || urlHostnameChecks(parsed.hostname);
    } catch {
        return false;
    }
}
