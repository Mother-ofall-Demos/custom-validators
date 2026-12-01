import { urlHostnameChecks } from '../../utilities/url-hostname-checks/url-hostname-checks.utility.ts';

const ABSOLUTE_WEB_URL_REGEX = /^https?:\/\/[^/?#]/i;
const INVALID_URL_CHARACTER_REGEX = /[\s\u0000-\u001f\u007f-\u009f\\<>"`{}|^\uD800-\uDFFF]/u;
const INVALID_PERCENT_ESCAPE_REGEX = /%(?![0-9a-f]{2})/i;

/**
 * Checks an absolute HTTP or HTTPS URL's syntax and hostname structure offline.
 *
 * Requires an explicit http:// or https:// prefix, in either ASCII case, and a
 * nonempty host. Accepts domain names, single-label hosts such as localhost, IPv4,
 * and bracketed IPv6, with optional credentials, port, path, query and fragment.
 * Ports follow the WHATWG parser: decimal 0–65535, including an empty port field.
 * Domains use DNS-style labels of 1–63 ASCII characters after IDNA processing,
 * with at most 253 characters excluding an optional final root dot; no TLD list
 * or DNS lookup is used. IPv6 zone identifiers are unsupported by the URL parser.
 *
 * No whitespace is trimmed. Raw whitespace, controls, backslashes, < > " ` { } | ^,
 * lone UTF-16 surrogates and malformed percent escapes are rejected. Unicode
 * domains and components otherwise follow the WHATWG parser, including IDNA
 * mapping, encoded hosts and legacy IPv4 forms such as 127.1 or 0x7f000001.
 * Percent escapes are checked as byte pairs, without decoding component contents
 * or verifying UTF-8. Other parser normalization, including dot segments and
 * credentials, is accepted; this is not a canonical-spelling or RFC-conformance check.
 * The original input is unchanged. Relative URLs and other schemes are unsupported.
 * Passing does not establish registration, reachability, ownership or content safety.
 * Non-string runtime inputs return false without coercion; parse errors return false.
 *
 * @param url - Absolute HTTP(S) URL string, without unescaped whitespace.
 * @returns True if the URL satisfies the implemented syntax and hostname rules;
 * otherwise, false, including for unsupported runtime types.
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
 * isValidUrl(' https://example.com '); // false (whitespace)
 * ```
 */
export function isValidUrl(url: string): boolean {
    if (
        typeof url !== 'string' ||
        !ABSOLUTE_WEB_URL_REGEX.test(url) ||
        INVALID_URL_CHARACTER_REGEX.test(url) ||
        INVALID_PERCENT_ESCAPE_REGEX.test(url)
    ) {
        return false;
    }

    try {
        const parsed = new URL(url);
        // Successful HTTP(S) parsing has already validated bracketed IPv6 hosts.
        return parsed.hostname.startsWith('[') || urlHostnameChecks(parsed.hostname);
    } catch {
        return false;
    }
}
