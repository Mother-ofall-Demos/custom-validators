import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
import { isValidUrl } from '../is-valid-url/is-valid-url.validator.ts';

const CORS_ORIGIN_REGEX = /^https?:\/\/[^/?#@]+$/i;

/**
 * Checks the syntax of a single HTTP or HTTPS origin.
 *
 * Accepts an HTTP(S) scheme, host and optional port, using isValidUrl for host syntax after
 * trimming. Rejects paths (including a trailing slash), queries, fragments, credentials, empty
 * ports, wildcard patterns, origin lists and the opaque token null. Interior whitespace remains
 * invalid. Does not check host existence, ownership or reachability.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param origin - HTTP(S) scheme, host and optional port as a string.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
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
    const normalizedOrigin = normalizeString(origin);
    if (normalizedOrigin === null) {
        return false;
    }

    // Check raw delimiters before URL parsing can discard them.
    return (
        CORS_ORIGIN_REGEX.test(normalizedOrigin) &&
        !normalizedOrigin.endsWith(':') &&
        isValidUrl(normalizedOrigin)
    );
}
