import { describe, expect, expectTypeOf, it } from 'vitest';
import type { IpAddressRange } from '../../enums/ip-address-range.type.ts';
import { ipAddressMatchesRanges } from './ip-address-matches-ranges.utility.ts';

describe('ipAddressMatchesRanges', () => {
    it.each([
        { cidr: '10.0.0.0/8', network: 0x0a000000n, hostBits: 24n },
        { cidr: '172.16.0.0/12', network: 0xac100000n, hostBits: 20n },
        { cidr: '192.0.0.9/32', network: 0xc0000009n, hostBits: 0n },
        { cidr: '2001:200::/23', network: 0x20010200000000000000000000000000n, hostBits: 105n },
        { cidr: '2620:4f:8000::/48', network: 0x2620004f800000000000000000000000n, hostBits: 80n },
        { cidr: '2001:db8::1/128', network: 0x20010db8000000000000000000000001n, hostBits: 0n },
    ])('matches exactly the inclusive endpoints and interior of $cidr', (range) => {
        const last = range.network + 2n ** range.hostBits - 1n;
        expect(ipAddressMatchesRanges(range.network, [range])).toBe(true);
        expect(ipAddressMatchesRanges(last, [range])).toBe(true);
        expect(ipAddressMatchesRanges((range.network + last) / 2n, [range])).toBe(true);
        expect(ipAddressMatchesRanges(range.network - 1n, [range])).toBe(false);
        expect(ipAddressMatchesRanges(last + 1n, [range])).toBe(false);
    });

    it.each([
        { cidr: '0.0.0.0/0', network: 0n, hostBits: 32n },
        { cidr: '::/0', network: 0n, hostBits: 128n },
    ])('supports every address in the family-wide range $cidr', (range) => {
        expect(ipAddressMatchesRanges(0n, [range])).toBe(true);
        expect(ipAddressMatchesRanges(2n ** range.hostBits - 1n, [range])).toBe(true);
    });

    it('returns false for an empty range list', () => {
        expect(ipAddressMatchesRanges(0n, [])).toBe(false);
    });

    it('checks later ranges without mutating a frozen range list', () => {
        const ranges = Object.freeze([
            Object.freeze({ cidr: '10.0.0.0/8', network: 0x0a000000n, hostBits: 24n }),
            Object.freeze({ cidr: '192.168.0.0/16', network: 0xc0a80000n, hostBits: 16n }),
        ]);
        expect(ipAddressMatchesRanges(0xc0a80101n, ranges)).toBe(true);
        expect(ipAddressMatchesRanges(0x08080808n, ranges)).toBe(false);
        expect(ranges).toEqual([
            { cidr: '10.0.0.0/8', network: 0x0a000000n, hostBits: 24n },
            { cidr: '192.168.0.0/16', network: 0xc0a80000n, hostBits: 16n },
        ]);
    });

    it('treats the cidr field as metadata rather than parsing it', () => {
        const range = { cidr: 'metadata only', network: 0x0a000000n, hostBits: 24n };
        expect(ipAddressMatchesRanges(0x0a000001n, [range])).toBe(true);
    });

    it('preserves precision when adjacent IPv6 integers exceed the safe Number range', () => {
        const range = {
            cidr: 'ffff:ffff:ffff:ffff:ffff:ffff:ffff:fffe/128',
            network: (1n << 128n) - 2n,
            hostBits: 0n,
        };
        expect(ipAddressMatchesRanges(range.network, [range])).toBe(true);
        expect(ipAddressMatchesRanges(range.network - 1n, [range])).toBe(false);
        expect(ipAddressMatchesRanges(range.network + 1n, [range])).toBe(false);
    });

    it.each([
        { name: 'a number address', value: 10, ranges: [{ network: 0n, hostBits: 8n }] },
        { name: 'a number network', value: 10n, ranges: [{ network: 0, hostBits: 8n }] },
        { name: 'a number host-bit count', value: 10n, ranges: [{ network: 0n, hostBits: 8 }] },
        { name: 'a missing range list', value: 10n, ranges: undefined },
    ])('propagates TypeError for $name supplied at runtime', ({ value, ranges }) => {
        expect(() => Reflect.apply(ipAddressMatchesRanges, undefined, [value, ranges])).toThrow(
            TypeError
        );
    });

    it('propagates errors from a custom range property unchanged', () => {
        const propertyError = new Error('Cannot access network');
        const range = {
            cidr: '10.0.0.0/8',
            hostBits: 24n,
            get network(): bigint {
                throw propertyError;
            },
        };
        let receivedError: unknown;
        try {
            ipAddressMatchesRanges(0x0a000001n, [range]);
        } catch (error) {
            receivedError = error;
        }
        expect(receivedError).toBe(propertyError);
    });

    it('has an internal, readonly range-list signature', () => {
        expectTypeOf(ipAddressMatchesRanges).toEqualTypeOf<
            (value: bigint, ranges: readonly IpAddressRange[]) => boolean
        >();
    });
});
