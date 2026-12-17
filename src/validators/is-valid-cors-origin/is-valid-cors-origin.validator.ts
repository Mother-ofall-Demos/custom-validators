import { isValidUrl } from '../is-valid-url/is-valid-url.validator.ts';

const CORS_ORIGIN_REGEX = /^https?:\/\/[^/?#@]+$/i;

/**
 * Checks the syntax of a single HTTP or HTTPS origin.
 *
 * Requires a case-insensitive `http://` or `https://`, a host, and an optional
 * port of ASCII digits in the range 0–65535. Host validation follows `isValidUrl`,
 * including localhost, IDNA domains, IPv4 and bracketed IPv6. Explicit default
 * ports and leading zeros in ports are accepted.
 *
 * Rejects paths (including a trailing slash), queries, fragments, credentials,
 * an empty port, wildcard patterns and the opaque origin token `null`.
 * No trimming or coercion is performed. This checks input syntax only. A valid
 * input can differ from its browser-serialized form. Passing does not establish host
 * existence, ownership or reachability.
 *
 * @param origin - HTTP(S) scheme, host and optional port as a string.
 * @returns True if the input has valid origin syntax. Malformed inputs and
 * non-string runtime arguments return false.
 *
 * @example
 * ```ts
 * isValidCorsOrigin('https://example.com'); // true
 * isValidCorsOrigin('http://localhost:3000'); // true
 * isValidCorsOrigin('https://[2001:db8::1]:8443'); // true
 * isValidCorsOrigin('https://example.com/'); // false
 * isValidCorsOrigin('https://example.com:'); // false
 * ```
 */
export function isValidCorsOrigin(origin: string): boolean {
    // Check raw delimiters before URL parsing can discard them.
    return (
        typeof origin === 'string' &&
        CORS_ORIGIN_REGEX.test(origin) &&
        !origin.endsWith(':') &&
        isValidUrl(origin)
    );
}
