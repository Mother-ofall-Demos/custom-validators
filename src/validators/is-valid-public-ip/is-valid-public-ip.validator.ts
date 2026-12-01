import {
    NON_PUBLIC_IPV4_RANGES,
    NON_PUBLIC_IPV6_RANGES,
    PUBLIC_IPV6_ALLOCATIONS,
} from '../../enums/public-ip-ranges.enum.ts';
import { ipAddressMatchesRanges } from '../../utilities/ip-address-matches-ranges/ip-address-matches-ranges.utility.ts';
import { ipAddressToInteger } from '../../utilities/ip-address-to-integer/ip-address-to-integer.utility.ts';

/**
 * Checks a bare IP literal against the bundled public-unicast address policy.
 *
 * IPv4 excludes every IANA special-purpose block plus multicast and reserved
 * space. IPv6 requires a bundled IANA allocation to a regional registry and
 * excludes its special-purpose subranges. Special-purpose addresses are excluded
 * even when marked globally reachable by IANA. The offline snapshot was reviewed
 * on 2026-11-29; future registry changes require a library update.
 *
 * IPv4-mapped IPv6 is classified by its embedded IPv4 value in dotted or
 * hexadecimal notation, matching isValidPrivateIp's representation policy.
 * Other transition and translation prefixes do not inherit an IPv4 classification.
 * This is not the inverse of isValidPrivateIp: both reject many special addresses.
 *
 * IPv4 requires four ASCII decimal octets from 0 to 255 without leading zeros.
 * IPv6 accepts full, compressed and mixed forms in either hexadecimal case.
 * No trimming, Unicode normalization, runtime coercion or input mutation occurs.
 * Brackets, URLs, ports, CIDR suffixes and zone identifiers are unsupported.
 *
 * Passing establishes the implemented syntax and prefix policy, not individual
 * assignment, current BGP routing, reachability, ownership or access safety.
 *
 * @param ip - Bare IPv4 or IPv6 address string without a zone identifier.
 * @returns True for valid syntax allowed by the bundled policy; otherwise, false,
 * including malformed strings and non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidPublicIp('8.8.8.8'); // true
 * isValidPublicIp('2606:4700:4700::1111'); // true
 * isValidPublicIp('::ffff:8.8.8.8'); // true (represented IPv4 address)
 * isValidPublicIp('10.0.0.1'); // false (private)
 * isValidPublicIp('100.64.0.1'); // false (shared CGNAT)
 * isValidPublicIp('127.0.0.1'); // false (loopback)
 * isValidPublicIp('192.0.2.1'); // false (documentation)
 * isValidPublicIp('192.0.0.9'); // false (special-purpose anycast)
 * isValidPublicIp('2001:db8::1'); // false (documentation)
 * isValidPublicIp('3000::1'); // false (reserved allocation)
 * isValidPublicIp('::ffff:192.168.1.1'); // false (represented private IPv4)
 * isValidPublicIp('8.8.08.8'); // false (leading zero)
 * ```
 */
export function isValidPublicIp(ip: string): boolean {
    const parsed = ipAddressToInteger(ip);
    if (parsed === undefined) {
        return false;
    }

    const isMappedIpv4 = parsed.version === 6 && parsed.value >> 32n === 0xffffn;
    if (parsed.version === 4 || isMappedIpv4) {
        return !ipAddressMatchesRanges(parsed.value & 0xffffffffn, NON_PUBLIC_IPV4_RANGES);
    }

    return (
        ipAddressMatchesRanges(parsed.value, PUBLIC_IPV6_ALLOCATIONS) &&
        !ipAddressMatchesRanges(parsed.value, NON_PUBLIC_IPV6_RANGES)
    );
}
