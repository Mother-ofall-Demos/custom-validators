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
 * Matches RFC 1918 IPv4 blocks 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16,
 * and RFC 4193 IPv6 unique-local block fc00::/7, including both fc00::/8 and
 * fd00::/8. This is range membership, not validation of ULA allocation or Global
 * ID generation. Every address in each block, including its endpoints, can pass.
 * RFC 4291 IPv4-mapped IPv6 addresses are classified by their embedded IPv4 value.
 *
 * IPv4 requires four ASCII decimal octets from 0 to 255 without leading zeros.
 * IPv6 accepts full, compressed and mixed notation in either hexadecimal case.
 * Does not trim whitespace, normalize Unicode, coerce runtime inputs or change
 * the input. Brackets, URLs, ports, CIDR prefixes and %zone suffixes are unsupported.
 *
 * Loopback, link-local, shared CGNAT, documentation, multicast, unspecified and
 * other reserved ranges are excluded unless they belong to the blocks above.
 * A false result does not establish that an address is public or reachable.
 * Assignment, ownership, routing, reachability and access safety are not checked.
 *
 * @param ip - Bare IPv4 or IPv6 address string without a zone identifier.
 * @returns True for valid syntax in a supported private range; otherwise, false,
 * including for non-string runtime inputs and malformed addresses.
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
    const parsed = ipAddressToInteger(ip);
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
