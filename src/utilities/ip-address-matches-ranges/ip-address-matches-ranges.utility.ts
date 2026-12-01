import type { IpAddressRange } from '../../types/ip-address-range.type.ts';

/**
 * Checks an exact IP integer against an internal list of numeric CIDR ranges.
 *
 * Compares the bits above each range's host-bit count with its network value.
 * The caller must provide an unsigned address integer of the matching family,
 * aligned network values and nonnegative host-bit counts within that family's
 * width. These preconditions and the descriptive cidr field are not validated.
 * BigInt comparisons preserve all address bits. Arguments are not changed.
 *
 * @param value - Unsigned 32-bit IPv4 or 128-bit IPv6 integer, already parsed.
 * @param ranges - Internal profiles for the same address family.
 * @returns True if any prefix matches; false otherwise, including an empty list.
 * @throws {TypeError} If runtime inputs lack array methods or use incompatible
 * operands for BigInt shifts, such as a number in place of a bigint.
 * @throws If a runtime input's custom methods or property access throw.
 *
 * @example
 * ```ts
 * const ranges = [{ cidr: '10.0.0.0/8', network: 0x0a000000n, hostBits: 24n }];
 * ipAddressMatchesRanges(0x0a000001n, ranges); // true
 * ipAddressMatchesRanges(0x0b000001n, ranges); // false
 * ipAddressMatchesRanges(0n, []); // false
 * ```
 */
export function ipAddressMatchesRanges(value: bigint, ranges: readonly IpAddressRange[]): boolean {
    return ranges.some((range) => value >> range.hostBits === range.network >> range.hostBits);
}
