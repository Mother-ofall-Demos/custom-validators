import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
import { isValidIPv4 } from '../is-valid-ipv4/is-valid-ipv4.validator.ts';
import { isValidIPv6 } from '../is-valid-ipv6/is-valid-ipv6.validator.ts';

const CIDR_SPLIT_CHARACTER = '/';

/**
 * Checks an IP address and prefix length in address/prefix notation.
 *
 * Requires exactly one ASCII slash with an address and nonempty ASCII decimal prefix. Prefixes
 * range from 0 to 32 for IPv4 and 0 to 128 for IPv6; leading zeros are accepted. Outer
 * whitespace is trimmed, while whitespace before the slash is not removed from an IPv6
 * component. IPv4 retains isValidIPv4's permissive numeric-part rules. IPv6 supports full,
 * compressed and mixed notation and literal %zone identifiers. Host bits need not be zero.
 * Checks syntax and prefix length without network alignment, assignment or reachability checks.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param cidr - IPv4 or IPv6 address followed by a slash and decimal prefix length.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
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
 * isValidCidr('192.0.2.1/24 '); // true (surrounding whitespace is trimmed)
 * isValidCidr('192.0.2.1'); // false (missing prefix)
 * ```
 */
export function isValidCidr(cidr: string): boolean {
    const normalizedCidr = normalizeString(cidr);
    if (normalizedCidr === null) {
        return false;
    }

    const separator = normalizedCidr.indexOf(CIDR_SPLIT_CHARACTER);
    if (separator === -1 || separator !== normalizedCidr.lastIndexOf(CIDR_SPLIT_CHARACTER)) {
        return false;
    }

    const ip = normalizedCidr.slice(0, separator);
    const prefix = normalizedCidr.slice(separator + 1);

    // Whitespace before the slash is interior to the CIDR, so do not trim an IPv6 part.
    // IPv4 retains its documented permissive numeric-part parsing.
    const ipv4 = isValidIPv4(ip);
    const ipv6 = ip === ip.trim() && isValidIPv6(ip);
    if (!ipv4 && !ipv6) {
        return false;
    }

    // Prefix lengths count bits and require decimal digits, not Number() coercion syntax.
    if (prefix === '' || /\D/.test(prefix)) {
        return false;
    }

    const numberedPrefix = Number(prefix);
    // check that the ip address is compatible with the prefix length
    if (ipv4 && numberedPrefix > 32) {
        return false;
    }
    if (ipv6 && numberedPrefix > 128) {
        return false;
    }

    return true;
}
