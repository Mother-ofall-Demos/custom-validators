import type { ParsedIpAddress } from '../../types/parsed-ip-address.type.ts';
import { isValidIPv6 } from '../../validators/is-valid-ipv6/is-valid-ipv6.validator.ts';

const DECIMAL_OCTET_REGEX = /^(?:0|[1-9][0-9]{0,2})$/;
const TOTAL_IPV6_GROUPS = 8;

/**
 * Parses a bare IPv4 or IPv6 literal into an exact unsigned integer and family.
 *
 * IPv4 requires four ASCII decimal octets from 0 to 255 without leading zeros.
 * IPv6 syntax delegates to isValidIPv6, accepting full, compressed and mixed
 * notation in either hexadecimal case, but this utility rejects all %zone suffixes.
 * IPv4-mapped IPv6 retains version 6. No whitespace is trimmed, Unicode normalized,
 * or URL/bracket/port/CIDR wrapper removed. Surrounding whitespace is rejected even
 * though the public isValidIPv6 validator trims. The input is unchanged.
 *
 * BigInt preserves all 32 or 128 address bits. Parsing establishes syntax only,
 * without checking assignment, routing, reachability or address-range membership.
 * Unsupported runtime types return undefined without coercion.
 *
 * @param ip - Bare IPv4 or IPv6 address string without a zone identifier.
 * @returns Its family and exact integer value, or undefined for invalid syntax,
 * unsupported wrappers or non-string runtime inputs.
 *
 * @example
 * ```ts
 * ipAddressToInteger('192.168.1.1'); // { version: 4, value: 3232235777n }
 * ipAddressToInteger('::1'); // { version: 6, value: 1n }
 * ipAddressToInteger('::ffff:192.168.1.1'); // { version: 6, value: 281473913979137n }
 * ipAddressToInteger('192.168.01.1'); // undefined (leading zero)
 * ipAddressToInteger('fd00::1%eth0'); // undefined (zone identifier)
 * ```
 */
export function ipAddressToInteger(ip: string): ParsedIpAddress | undefined {
    if (typeof ip !== 'string' || ip.includes('%')) {
        return undefined;
    }

    if (!ip.includes(':')) {
        const octets = ip.split('.');
        if (
            octets.length !== 4 ||
            !octets.every((octet) => DECIMAL_OCTET_REGEX.test(octet) && Number(octet) <= 255)
        ) {
            return undefined;
        }

        return {
            version: 4,
            value: octets.reduce((value, octet) => (value << 8n) | BigInt(octet), 0n),
        };
    }

    // Keep this parser's strict precondition when the public validator trims its input.
    if (ip !== ip.trim() || !isValidIPv6(ip)) {
        return undefined;
    }

    let address = ip;
    if (address.includes('.')) {
        const separator = address.lastIndexOf(':');
        const ipv4Value = address
            .slice(separator + 1)
            .split('.')
            .reduce((value, octet) => value * 256 + Number(octet), 0);
        // A validated IPv4 tail fits exactly in Number and occupies two 16-bit groups.
        address =
            address.slice(0, separator + 1) +
            Math.floor(ipv4Value / 65536).toString(16) +
            ':' +
            (ipv4Value % 65536).toString(16);
    }

    const sides = address.split('::').map((side) => (side === '' ? [] : side.split(':')));
    const omittedGroups = TOTAL_IPV6_GROUPS - sides.flat().length;
    const groups = sides.flatMap((side, index) =>
        index === 0 ? [...side, ...Array<string>(omittedGroups).fill('0')] : side
    );
    return {
        version: 6,
        value: BigInt('0x' + groups.map((group) => group.padStart(4, '0')).join('')),
    };
}
