import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';

const TOTAL_HEXADECIMAL_PARTS = 8;
const HEXADECIMAL_PART_REGEX = /^[0-9a-fA-F]{1,4}$/;
const DECIMAL_OCTET_REGEX = /^(?:0|[1-9][0-9]{0,2})$/;
const ZONE_ID_REGEX = /^[0-9A-Za-z_.:~-]+$/;

/**
 * Checks an IPv6 address's hexadecimal, compressed, or mixed IPv4/IPv6 syntax.
 *
 * Accepts full, compressed and mixed IPv4/IPv6 strings in either hexadecimal case after
 * trimming. One :: must replace at least one group. Embedded IPv4 octets require ASCII decimal
 * 0–255 without leading zeros. An optional literal %zone uses [0-9A-Za-z_.:~-]+ without
 * interface lookup, decoding or scope enforcement. Interior whitespace, bracketed literals,
 * ports, CIDR wrappers and URLs fail. Checks syntax without assignment, reachability or
 * interface-existence checks.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param ip - IPv6 address string, optionally followed by a literal %zone identifier.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidIPv6('2001:0db8:0000:0000:0000:0000:0000:0001'); // true
 * isValidIPv6('2001:db8::1'); // true
 * isValidIPv6('::'); // true
 * isValidIPv6('::1'); // true
 * isValidIPv6('::ffff:192.0.2.1'); // true
 * isValidIPv6('1:2:3:4:5:6:192.0.2.1'); // true
 * isValidIPv6('fe80::1%eth0'); // true
 * isValidIPv6('2001::db8::1'); // false (repeated compression)
 * isValidIPv6('::ffff:192.0.02.1'); // false (leading zero in an IPv4 octet)
 * isValidIPv6('[::1]'); // false (bracketed literal)
 * isValidIPv6('2001:db8::/32'); // false (CIDR prefix)
 * isValidIPv6(' ::1 '); // true (surrounding whitespace is trimmed)
 * ```
 */
export function isValidIPv6(ip: string): boolean {
    const normalizedIp = normalizeString(ip);
    if (normalizedIp === null) {
        return false;
    }

    let address = normalizedIp;
    const zoneSeparator = address.indexOf('%');
    if (zoneSeparator !== -1) {
        if (!ZONE_ID_REGEX.test(address.slice(zoneSeparator + 1))) {
            return false;
        }
        address = address.slice(0, zoneSeparator);
    }

    if (address.includes('.')) {
        const ipv4Separator = address.lastIndexOf(':');
        if (ipv4Separator === -1) {
            return false;
        }

        const octets = address.slice(ipv4Separator + 1).split('.');
        if (
            octets.length !== 4 ||
            !octets.every((octet) => DECIMAL_OCTET_REGEX.test(octet) && Number(octet) <= 255)
        ) {
            return false;
        }

        // A dotted-decimal tail occupies exactly two 16-bit hexadecimal groups.
        // Its numeric value is immaterial when checking the remaining structure.
        address = address.slice(0, ipv4Separator + 1) + '0:0';
    }

    const sides = address.split('::');
    if (sides.length > 2) {
        return false;
    }

    const parts = sides.flatMap((side) => (side === '' ? [] : side.split(':')));
    if (!parts.every((part) => HEXADECIMAL_PART_REGEX.test(part))) {
        return false;
    }

    // Compression must stand for at least one omitted group, never zero groups.
    return sides.length === 2
        ? parts.length < TOTAL_HEXADECIMAL_PARTS
        : parts.length === TOTAL_HEXADECIMAL_PARTS;
}
