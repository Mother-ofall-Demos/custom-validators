import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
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
 * Trims the literal and uses the offline IANA snapshot in public-ip-ranges.enum.ts. IPv4
 * excludes all special-purpose parent blocks, multicast and reserved space. IPv6 requires a
 * bundled regional-registry allocation and excludes special-purpose subranges, even when marked
 * globally reachable. IPv4-mapped IPv6 follows the embedded IPv4 value; other transition forms
 * do not. Syntax follows strict ipAddressToInteger rules, without zones or wrappers. Passing
 * establishes the bundled prefix policy without individual assignment, current routing or
 * reachability checks.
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
    const normalizedIp = normalizeString(ip);
    if (normalizedIp === null) {
        return false;
    }

    const parsed = ipAddressToInteger(normalizedIp);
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
