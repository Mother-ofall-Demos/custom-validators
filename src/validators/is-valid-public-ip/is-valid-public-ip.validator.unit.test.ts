import { BlockList, isIP } from 'node:net';
import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import { isValidPrivateIp, isValidPublicIp as publicIsValidPublicIp } from '../../../index.ts';
import {
    NON_PUBLIC_IPV4_RANGES,
    NON_PUBLIC_IPV6_RANGES,
    PUBLIC_IPV6_ALLOCATIONS,
} from '../../enums/public-ip-ranges.enum.ts';
import { isValidPublicIp } from './is-valid-public-ip.validator.ts';

type RuntimeIpCase = { name: string; value: unknown };

// Independently transcribed IANA snapshot; native subnet matching is the boundary oracle.
const IPV4_EXCLUSIONS = [
    ['0.0.0.0', 8],
    ['10.0.0.0', 8],
    ['100.64.0.0', 10],
    ['127.0.0.0', 8],
    ['169.254.0.0', 16],
    ['172.16.0.0', 12],
    ['192.0.0.0', 24],
    ['192.0.2.0', 24],
    ['192.31.196.0', 24],
    ['192.52.193.0', 24],
    ['192.88.99.0', 24],
    ['192.168.0.0', 16],
    ['192.175.48.0', 24],
    ['198.18.0.0', 15],
    ['198.51.100.0', 24],
    ['203.0.113.0', 24],
    ['224.0.0.0', 4],
    ['240.0.0.0', 4],
] as const;

const IPV6_ALLOCATIONS = [
    ['2001:200::', 23],
    ['2001:400::', 23],
    ['2001:600::', 23],
    ['2001:800::', 22],
    ['2001:c00::', 23],
    ['2001:e00::', 23],
    ['2001:1200::', 23],
    ['2001:1400::', 22],
    ['2001:1800::', 23],
    ['2001:1a00::', 23],
    ['2001:1c00::', 22],
    ['2001:2000::', 19],
    ['2001:4000::', 23],
    ['2001:4200::', 23],
    ['2001:4400::', 23],
    ['2001:4600::', 23],
    ['2001:4800::', 23],
    ['2001:4a00::', 23],
    ['2001:4c00::', 23],
    ['2001:5000::', 20],
    ['2001:8000::', 19],
    ['2001:a000::', 20],
    ['2001:b000::', 20],
    ['2003::', 18],
    ['2400::', 12],
    ['2410::', 12],
    ['2600::', 12],
    ['2610::', 23],
    ['2620::', 23],
    ['2630::', 12],
    ['2800::', 12],
    ['2a00::', 12],
    ['2a10::', 12],
    ['2c00::', 12],
] as const;

const IPV6_EXCLUSIONS = [
    ['2001:db8::', 32],
    ['2620:4f:8000::', 48],
] as const;

const ipv4Exclusions = new BlockList();
const ipv6Allocations = new BlockList();
const ipv6Exclusions = new BlockList();
for (const [network, prefix] of IPV4_EXCLUSIONS) {
    ipv4Exclusions.addSubnet(network, prefix, 'ipv4');
}
for (const [network, prefix] of IPV6_ALLOCATIONS) {
    ipv6Allocations.addSubnet(network, prefix, 'ipv6');
}
for (const [network, prefix] of IPV6_EXCLUSIONS) {
    ipv6Exclusions.addSubnet(network, prefix, 'ipv6');
}

function ipv4FromInteger(value: bigint): string {
    return [24n, 16n, 8n, 0n].map((shift) => String((value >> shift) & 255n)).join('.');
}

function ipv6FromInteger(value: bigint): string {
    return Array.from({ length: 8 }, (_, index) =>
        ((value >> BigInt(112 - 16 * index)) & 65535n).toString(16)
    ).join(':');
}

function trailingCompressedNetworkValue(network: string): bigint {
    const hex = network
        .slice(0, -2)
        .split(':')
        .map((group) => group.padStart(4, '0'))
        .join('')
        .padEnd(32, '0');
    return BigInt('0x' + hex);
}

describe('isValidPublicIp', () => {
    it.each([
        '1.1.1.1',
        '8.8.8.8',
        '9.9.9.9',
        '93.184.216.34',
        '100.63.255.255',
        '100.128.0.0',
        '172.15.255.255',
        '172.32.0.0',
        '192.0.1.1',
        '192.169.0.1',
        '198.17.255.255',
        '198.20.0.0',
        '223.255.255.255',
        '2001:4860:4860::8888',
        '2606:4700:4700::1111',
        '2606:4700:4700:0000:0000:0000:0000:1111',
        '2A00:1450:4001::200E',
        '2410::1',
        '2001:4860::8.8.8.8',
        '::ffff:8.8.8.8',
        '::FFFF:808:808',
        '0:0:0:0:0:ffff:8.8.8.8',
        '0000:0000:0000:0000:0000:FFFF:0808:0808',
    ])('accepts ordinary public address %s', (ip) => {
        expect(isIP(ip)).not.toBe(0);
        expect(isValidPublicIp(ip)).toBe(true);
    });

    it.each([
        '0.0.0.0',
        '10.0.0.1',
        '100.64.0.1',
        '127.0.0.1',
        '169.254.0.1',
        '172.16.0.1',
        '192.0.0.0',
        '192.0.0.8',
        '192.0.0.9',
        '192.0.0.10',
        '192.0.0.170',
        '192.0.2.1',
        '192.31.196.1',
        '192.52.193.1',
        '192.88.99.1',
        '192.88.99.2',
        '192.168.1.1',
        '192.175.48.1',
        '198.18.0.1',
        '198.19.255.255',
        '198.51.100.1',
        '203.0.113.1',
        '224.0.0.1',
        '239.255.255.255',
        '240.0.0.1',
        '255.255.255.255',
        '::',
        '::1',
        '::8.8.8.8',
        '::ffff:0:8.8.8.8',
        '::ffff:10.0.0.1',
        '::ffff:192.0.2.1',
        '::ffff:127.0.0.1',
        '64:ff9b::8.8.8.8',
        '64:ff9b:1::1',
        '100::1',
        '100:0:0:1::1',
        '2001::1',
        '2001:1::1',
        '2001:1::2',
        '2001:1::3',
        '2001:2::1',
        '2001:3::1',
        '2001:4:112::1',
        '2001:10::1',
        '2001:20::1',
        '2001:30::1',
        '2001:db8::1',
        '2001:1000::1',
        '2002:808:808::1',
        '2620:4f:8000::1',
        '2d00::1',
        '3000::1',
        '3ffe::1',
        '3fff::1',
        '4000::1',
        '5f00::1',
        'fc00::1',
        'fd00::1',
        'fe80::1',
        'fec0::1',
        'ff0e::1',
        'ffff:ffff:ffff:ffff:ffff:ffff:ffff:ffff',
    ])('rejects non-global, special-purpose or reserved address %s', (ip) => {
        expect(isIP(ip)).not.toBe(0);
        expect(isValidPublicIp(ip)).toBe(false);
    });

    it.each(IPV4_EXCLUSIONS)(
        'checks endpoints and neighbors of excluded IPv4 %s/%i',
        (network, prefix) => {
            const first = network
                .split('.')
                .reduce((value, octet) => value * 256n + BigInt(octet), 0n);
            const last = first + 2n ** BigInt(32 - prefix) - 1n;
            for (const value of [first - 1n, first, first + 1n, last, last + 1n]) {
                if (value < 0n || value > 0xffffffffn) {
                    continue;
                }
                const ip = ipv4FromInteger(value);
                const expected = !ipv4Exclusions.check(ip, 'ipv4');
                expect(isValidPublicIp(ip), ip).toBe(expected);
                expect(isValidPublicIp('::ffff:' + ip), ip).toBe(expected);
                expect(
                    isValidPublicIp(
                        '::ffff:' +
                            (value >> 16n).toString(16) +
                            ':' +
                            (value & 65535n).toString(16)
                    ),
                    ip
                ).toBe(expected);
            }
        }
    );

    it.each([...IPV6_ALLOCATIONS, ...IPV6_EXCLUSIONS])(
        'matches native prefix checks at IPv6 %s/%i boundaries',
        (network, prefix) => {
            const first = trailingCompressedNetworkValue(network);
            const last = first + 2n ** BigInt(128 - prefix) - 1n;
            for (const value of [first - 1n, first, first + 1n, last - 1n, last, last + 1n]) {
                const ip = ipv6FromInteger(value);
                const expected =
                    ipv6Allocations.check(ip, 'ipv6') && !ipv6Exclusions.check(ip, 'ipv6');
                expect(isIP(ip), ip).toBe(6);
                expect(isValidPublicIp(ip), ip).toBe(expected);
            }
        }
    );

    it('keeps the bundled numeric profiles aligned with the independently transcribed CIDRs', () => {
        expect(NON_PUBLIC_IPV4_RANGES.map((range) => range.cidr)).toEqual(
            IPV4_EXCLUSIONS.map(([network, prefix]) => `${network}/${prefix}`)
        );
        expect(PUBLIC_IPV6_ALLOCATIONS.map((range) => range.cidr)).toEqual(
            IPV6_ALLOCATIONS.map(([network, prefix]) => `${network}/${prefix}`)
        );
        expect(NON_PUBLIC_IPV6_RANGES.map((range) => range.cidr)).toEqual(
            IPV6_EXCLUSIONS.map(([network, prefix]) => `${network}/${prefix}`)
        );
        for (const range of [
            ...NON_PUBLIC_IPV4_RANGES,
            ...PUBLIC_IPV6_ALLOCATIONS,
            ...NON_PUBLIC_IPV6_RANGES,
        ]) {
            expect(range.network % 2n ** range.hostBits, range.cidr).toBe(0n);
            const network = range.cidr.slice(0, range.cidr.indexOf('/'));
            const ipv4 = network.includes('.');
            const expectedNetwork = ipv4
                ? network.split('.').reduce((value, octet) => value * 256n + BigInt(octet), 0n)
                : trailingCompressedNetworkValue(network);
            expect(range.network, range.cidr).toBe(expectedNetwork);
            expect(range.hostBits, range.cidr).toBe(
                BigInt((ipv4 ? 32 : 128) - Number(range.cidr.split('/').at(-1)))
            );
        }
    });

    it.each([
        '',
        '8.8.8',
        '8.8.8.8.8',
        '8..8.8',
        '8.8.8.256',
        '08.8.8.8',
        '8.08.8.8',
        '+8.8.8.8',
        '8.8.8.-0',
        '0x8.8.8.8',
        '0b1000.8.8.8',
        '1e1.8.8.8',
        '8.8.1e-1.8',
        '134744072',
        '8.8.\t8.8',
        '8.8.8.8\u0000',
        '８.8.8.8',
        '٨.8.8.8',
        '8。8.8.8',
        '2001::4860::1',
        '2001:4860:::1',
        '2001:4860::g',
        '2001:4860::10000',
        '2001:4860:0:0:0:0:1',
        '2001:4860:0:0:0:0:0:0:1',
        '2001:4860::１',
        '2001:4860::1%eth0',
        '8.8.8.8%eth0',
        '::ffff:08.8.8.8',
        '::ffff:8.8.8.256',
        '::ffff:8.8.8',
        '::ffff:8.8.8.8%3',
        '[2001:4860::1]',
        '[2001:4860::1]:80',
        '8.8.8.8:80',
        '8.8.8.8/32',
        '2001:4860::1/128',
        'http://8.8.8.8',
        'https://[2001:4860::1]',
        'example.com',
    ])('rejects malformed syntax or unsupported representation %j', (ip) => {
        expect(isValidPublicIp(ip)).toBe(false);
    });

    it.each<RuntimeIpCase>([
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'a number', value: 134744072 },
        { name: 'a bigint', value: 134744072n },
        { name: 'a boolean', value: true },
        { name: 'a Symbol', value: Symbol('ip') },
        { name: 'a plain object', value: {} },
        { name: 'an array', value: ['8.8.8.8'] },
        { name: 'a boxed string', value: new String('8.8.8.8') },
    ])('returns false for the non-string runtime input $name', ({ value }) => {
        expect(Reflect.apply(isValidPublicIp, undefined, [value])).toBe(false);
    });

    it('does not coerce objects or access their properties', () => {
        const conversion = vi.fn(() => {
            throw new Error('Unexpected conversion');
        });
        const ip = {
            [Symbol.toPrimitive]: conversion,
            get includes() {
                return conversion();
            },
        };
        expect(Reflect.apply(isValidPublicIp, undefined, [ip])).toBe(false);
        expect(conversion).not.toHaveBeenCalled();
    });

    it('rejects special-use addresses that are also outside the private ranges', () => {
        for (const ip of ['127.0.0.1', '169.254.1.1', '100.64.0.1', '192.0.2.1', '2001:db8::1']) {
            expect(isValidPrivateIp(ip)).toBe(false);
            expect(isValidPublicIp(ip)).toBe(false);
        }
    });

    it('preserves spelling and returns consistent results across repeated calls', () => {
        const ip = '2A00:1450:4001::200E';
        for (let call = 0; call < 3; call++) {
            expect(isValidPublicIp(ip)).toBe(true);
            expect(isValidPublicIp('2001:db8::1')).toBe(false);
        }
        expect(ip).toBe('2A00:1450:4001::200E');
    });

    it('exports a plain boolean validator through the package entry point', () => {
        expect(publicIsValidPublicIp).toBe(isValidPublicIp);
        expect(publicIsValidPublicIp('8.8.8.8')).toBe(true);
        expect(publicIsValidPublicIp('127.0.0.1')).toBe(false);
        expectTypeOf(publicIsValidPublicIp).toEqualTypeOf<(ip: string) => boolean>();
    });
});

describe('isValidPublicIp input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from ip',
        (whitespace) => {
            const value = '8.8.8.8';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidPublicIp(candidate)).toBe(true);
            }
        }
    );

    it.each([
        undefined,
        null,
        123,
        123n,
        true,
        Symbol('input'),
        [],
        ['8.8.8.8'],
        new String('8.8.8.8'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string ip (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidPublicIp, undefined, [value])).toBe(false);
    });
});
