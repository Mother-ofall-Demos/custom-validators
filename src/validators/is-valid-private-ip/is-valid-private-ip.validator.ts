import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
import { ipAddressToInteger } from '../../utilities/ip-address-to-integer/ip-address-to-integer.utility.ts';

// Inclusive endpoints of the three private-use IPv4 blocks in RFC 1918 section 3.
const PRIVATE_IPV4_RANGES = [
    { start: 0x0a000000n, end: 0x0affffffn }, // 10.0.0.0/8
    { start: 0xac100000n, end: 0xac1fffffn }, // 172.16.0.0/12
    { start: 0xc0a80000n, end: 0xc0a8ffffn }, // 192.168.0.0/16
] as const;

/**
 * Checks whether a bare IP literal belongs to the supported private address ranges.
 *
 * Trims the literal and checks strict decimal IPv4, or full/compressed/mixed IPv6, for RFC 1918
 * IPv4 ranges or RFC 4193 fc00::/7. Both fc00::/8 and fd00::/8 are accepted without
 * ULA-allocation or Global-ID checks. IPv4-mapped IPv6 follows its embedded IPv4 value; other
 * transition forms do not. Leading-zero octets, interior whitespace, zones and wrappers fail.
 * Loopback, link-local, CGNAT and other special ranges outside those blocks fail; rejection does
 * not establish public routability. Does not check assignment or safety.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param ip - Bare IPv4 or IPv6 address string without a zone identifier.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidPrivateIp('10.0.0.1'); // true
 * isValidPrivateIp('172.31.255.255'); // true
 * isValidPrivateIp('192.168.1.1'); // true
 * isValidPrivateIp('fd12:3456:789a::1'); // true
 * isValidPrivateIp('::ffff:192.168.1.1'); // true
 * isValidPrivateIp('::ffff:c0a8:101'); // true (same mapped address)
 * isValidPrivateIp('172.32.0.1'); // false (outside RFC 1918)
 * isValidPrivateIp('127.0.0.1'); // false (loopback)
 * isValidPrivateIp('fe80::1'); // false (link-local)
 * isValidPrivateIp('192.168.01.1'); // false (leading zero)
 * isValidPrivateIp('fd00::1%eth0'); // false (zone identifier)
 * ```
 */
export function isValidPrivateIp(ip: string): boolean {
    const normalizedIp = normalizeString(ip);
    if (normalizedIp === null) {
        return false;
    }

    const parsed = ipAddressToInteger(normalizedIp);
    if (parsed === undefined) {
        return false;
    }

    let value = parsed.value;
    if (parsed.version === 6) {
        // fc00::/7 has seven leading bits 1111110, leaving 121 host bits.
        if (value >> 121n === 0x7en) {
            return true;
        }

        // Only ::ffff:0:0/96 represents mapped IPv4 nodes (RFC 4291 section 2.5.5.2).
        if (value >> 32n !== 0xffffn) {
            return false;
        }
        value &= 0xffffffffn;
    }

    return PRIVATE_IPV4_RANGES.some((range) => value >= range.start && value <= range.end);
}
