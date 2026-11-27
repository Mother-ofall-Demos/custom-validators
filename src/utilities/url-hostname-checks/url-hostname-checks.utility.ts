const MAX_HOSTNAME_LENGTH = 253;
const HOSTNAME_LABEL_REGEX = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;

/**
 * Checks DNS-label structure and length after parsing an HTTP(S) URL hostname.
 *
 * Requires an ASCII hostname already processed by the WHATWG URL parser. The
 * caller handles bracketed IPv6 separately; IP-address and IDNA validity belong
 * to the parser. This helper does not perform those checks independently.
 * Accepts single-label hosts, an optional final root dot, and case-insensitive
 * labels of 1–63 letters/digits/hyphens with no leading or trailing hyphen.
 * The name excluding its root dot must contain at most 253 ASCII characters.
 * No TLD allowlist, public-suffix lookup, DNS query or input mutation is used.
 *
 * @param hostname - Parsed ASCII domain or serialized IPv4 hostname, without a port.
 * @returns Whether the hostname satisfies the implemented label and length rules.
 * @throws {TypeError} If a runtime input lacks the required string operations.
 *
 * @example
 * ```ts
 * urlHostnameChecks('example.test'); // true
 * urlHostnameChecks('localhost.'); // true
 * urlHostnameChecks('bad..example'); // false
 * urlHostnameChecks('-example.com'); // false
 * ```
 */
export function urlHostnameChecks(hostname: string): boolean {
    const name = hostname.endsWith('.') ? hostname.slice(0, -1) : hostname;
    return (
        name.length > 0 &&
        name.length <= MAX_HOSTNAME_LENGTH &&
        name.split('.').every((label) => HOSTNAME_LABEL_REGEX.exec(label)?.[0] === label)
    );
}
