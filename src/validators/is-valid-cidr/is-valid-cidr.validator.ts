import { isValidIPv4 } from '../is-valid-ipv4/is-valid-ipv4.validator.ts';
import { isValidIPv6 } from '../is-valid-ipv6/is-valid-ipv6.validator.ts';

const CIDR_SPLIT_CHARACTER = '/';
const CIDR_PARTS = 2;

/**
 * Checks an IP address and prefix length in address/prefix notation.
 *
 * Requires exactly one ASCII slash and a nonempty prefix of ASCII decimal digits.
 * Prefix lengths range from 0 to 32 for IPv4 and 0 to 128 for IPv6, inclusive.
 * Leading zeros in the prefix are accepted; signs, fractions, exponent notation,
 * and whitespace in the prefix are rejected.
 *
 * Address validation delegates to isValidIPv4 and isValidIPv6. IPv4 parts follow
 * the existing permissive Number() conversion rules, including leading zeros,
 * surrounding whitespace, signs, numeric-base prefixes, and exponent notation.
 * IPv6 supports full, compressed, and mixed notation and optional literal %zone
 * identifiers. There is no additional trimming or Unicode normalization, and the
 * input is unchanged.
 *
 * Host bits need not be zero. This checks the implemented address rules and prefix
 * length, not canonical network alignment, assignment, or reachability. Input must
 * be a string; runtime type validation is not performed before splitting it.
 *
 * @param cidr - IPv4 or IPv6 address followed by a slash and decimal prefix length.
 * @returns `true` if the address passes its validator and the prefix is an ASCII
 * decimal integer within the address family's range; otherwise, `false`.
 * @throws {TypeError} If a non-string runtime input lacks a callable split method,
 * such as null, undefined, or a number.
 *
 * @example
 * ```ts
 * isValidCidr('192.0.2.0/24'); // true
 * isValidCidr('192.0.2.1/24'); // true (host bits need not be zero)
 * isValidCidr('0.0.0.0/0'); // true
 * isValidCidr('192.0.2.1/32'); // true
 * isValidCidr('192.0.2.1/024'); // true (leading zeros are accepted)
 * isValidCidr('001.002.003.004/24'); // true (permissive IPv4 address rules)
 * isValidCidr('2001:db8::/64'); // true
 * isValidCidr('::1/128'); // true
 * isValidCidr('::ffff:192.0.2.1/96'); // true
 * isValidCidr('fe80::1%eth0/64'); // true (literal IPv6 zone)
 * isValidCidr('192.0.2.1/33'); // false
 * isValidCidr('::1/129'); // false
 * isValidCidr('192.0.2.1/'); // false (empty prefix)
 * isValidCidr('192.0.2.1/24.5'); // false (fractional prefix)
 * isValidCidr('192.0.2.1/0x10'); // false (nondecimal prefix)
 * isValidCidr('192.0.2.1/24 '); // false (prefix whitespace)
 * isValidCidr('192.0.2.1'); // false (missing prefix)
 * ```
 */
export function isValidCidr(cidr: string): boolean {
    const parts = cidr.split(CIDR_SPLIT_CHARACTER);
    if (parts.length !== CIDR_PARTS) {
        return false;
    }

    const [ip, prefix] = parts;

    // sanity check for the type of the ip and prefix
    if (typeof ip !== 'string') {
        return false;
    }
    if (typeof prefix !== 'string') {
        return false;
    }

    // verify the ip address (initial format before checking the prefix)
    if (!isValidIPv4(ip) && !isValidIPv6(ip)) {
        return false;
    }

    // Prefix lengths count bits and require decimal digits, not Number() coercion syntax.
    if (prefix === '' || /\D/.test(prefix)) {
        return false;
    }

    const numberedPrefix = Number(prefix);
    // check that the ip address is compatible with the prefix length
    if (isValidIPv4(ip) && numberedPrefix > 32) {
        return false;
    }
    if (isValidIPv6(ip) && numberedPrefix > 128) {
        return false;
    }

    return true;
}
