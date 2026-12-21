import { isIPv6 as nativeIsIPv6 } from 'node:net';
import { describe, expect, expectTypeOf, it } from 'vitest';
import { isValidIPv6 as publicIsValidIPv6 } from '../../../index.ts';
import { isValidIPv6 } from './is-valid-ipv6.validator.ts';

// Includes RFC 4291 section 2.2 examples and synthetic syntax boundaries.
// These do not assert assignment, reachability, or interface existence.
const VALID_ADDRESSES = [
    'ABCD:EF01:2345:6789:ABCD:EF01:2345:6789',
    '2001:DB8:0:0:8:800:200C:417A',
    '2001:0db8:0000:0000:0008:0800:200c:417a',
    '0:0:0:0:0:0:0:0',
    '0:0:0:0:0:0:0:1',
    'ffff:ffff:ffff:ffff:ffff:ffff:ffff:ffff',
    '1:2:3:4:5:6:7:8',
    '0001:0002:0003:0004:0005:0006:0007:0008',
    '2001:DB8::8:800:200C:417A',
    'FF01::101',
    '::',
    '::1',
    '1::',
    '1:2:3:4:5:6:7::',
    '::1:2:3:4:5:6:7',
    '1:2:3::4:5:6:7',
    '0:0::0:0:0:0:1',
    '64:ff9b::192.0.2.33',
    '::ffff:192.0.2.128',
    '::FFFF:129.144.52.38',
    '0:0:0:0:0:FFFF:129.144.52.38',
    '0:0:0:0:0:0:13.1.68.3',
    '::13.1.68.3',
    '::0.0.0.0',
    '::255.255.255.255',
    '1:2:3:4:5:6:192.0.2.1',
    '1:2:3:4:5::192.0.2.1',
] as const;

describe('isValidIPv6', () => {
    it.each(VALID_ADDRESSES)('accepts the standard address form %s', (ip) => {
        expect(nativeIsIPv6(ip)).toBe(true);
        expect(isValidIPv6(ip)).toBe(true);
    });

    it.each([0, 1, 2, 3, 4, 5, 6, 7])(
        'accepts every zero-run length starting at group index %i',
        (start) => {
            for (let count = 1; count <= 8 - start; count++) {
                const groups = Array.from({ length: 8 }, (_, index) => String(index + 1));
                groups.fill('0', start, start + count);
                const full = groups.map((group) => group.padStart(4, '0')).join(':');
                const compressed =
                    groups.slice(0, start).join(':') + '::' + groups.slice(start + count).join(':');

                for (const ip of [full, compressed]) {
                    expect(nativeIsIPv6(ip), ip).toBe(true);
                    expect(isValidIPv6(ip), ip).toBe(true);
                }
            }
        }
    );

    it.each(['0', '1', 'f', '00', 'FfFf', '0000', '10000', '-1', '+1', '0x1', 'g', '', '１'])(
        'matches an independent parser when %j replaces each hexadecimal group',
        (group) => {
            for (let index = 0; index < 8; index++) {
                const parts = ['1', '2', '3', '4', '5', '6', '7', '8'];
                parts[index] = group;
                const ip = parts.join(':');
                expect(isValidIPv6(ip), ip).toBe(nativeIsIPv6(ip));
            }
        }
    );

    it.each([0, 1, 2, 3, 4, 5, 6, 7])(
        'counts an IPv4 tail as two groups after %i explicit hexadecimal groups',
        (count) => {
            const prefix = Array<string>(count).fill('1').join(':');
            const full = (prefix === '' ? '' : prefix + ':') + '192.0.2.1';
            const compressed = prefix + '::192.0.2.1';

            expect(nativeIsIPv6(full), full).toBe(count === 6);
            expect(isValidIPv6(full), full).toBe(count === 6);
            expect(nativeIsIPv6(compressed), compressed).toBe(count < 6);
            expect(isValidIPv6(compressed), compressed).toBe(count < 6);
        }
    );

    it.each([0, 1, 2, 3])(
        'matches an independent parser for every IPv4 octet value at index %i',
        (index) => {
            for (let value = -1; value <= 256; value++) {
                const octets = ['0', '0', '0', '0'];
                octets[index] = String(value);
                const ip = '::ffff:' + octets.join('.');
                expect(isValidIPv6(ip), ip).toBe(nativeIsIPv6(ip));
            }
        }
    );

    it.each([
        '',
        '00',
        '01',
        '001',
        '256',
        '-1',
        '+1',
        '-0',
        '0xC0',
        '0b1',
        '0o1',
        '1e2',
        '1e-1',
        ' 1',
        '\t1',
        '1a',
        'NaN',
        'Infinity',
        '１',
        '١',
    ])('rejects the nondecimal, noncanonical, or out-of-range IPv4 octet %j', (octet) => {
        for (const index of [0, 1, 2, 3]) {
            const octets = ['192', '0', '2', '1'];
            octets[index] = octet;
            const ip = '::ffff:' + octets.join('.');
            expect(isValidIPv6(ip), ip).toBe(false);
        }
    });

    it.each([
        '',
        ':',
        '1',
        '1:2:3:4:5:6:7',
        '1:2:3:4:5:6:7:8:9',
        '::1:2:3:4:5:6:7:8',
        '1:2:3:4:5:6:7:8::',
        '1:2:3:4::5:6:7:8',
        '1:2:3:4:5:6::192.0.2.1',
        '2001::db8::1',
        '::1::',
        ':::1',
        '1:::2',
        '::::',
        ':1:2:3:4:5:6:7',
        '1:2:3:4:5:6:7:',
        '2001:db8::12345',
        '2001:db8::g',
        '2001:db8::+1',
        '2001:db8::-1',
        '2001:db8::0x1',
        '192.0.2.1',
        '::ffff:192.0.2',
        '::ffff:192.0.2.1.2',
        '::ffff:192.0.2.1:1',
        '192.0.2.1::',
        '1.2.3.4:1:2:3:4:5:6',
        '2001:db8::1.2.3.4:192.0.2.1',
        '[::1]',
        '[::1]:443',
        '2001:db8::/32',
        'http://[::1]',
        '[v1.fe80]',
        '2001:db8::\u200b1',
        '2001:db8::1\u0000',
        '2001:db8::１',
        '2001:db8::Ａ',
        '2001:db8::١',
        '2001：db8::1',
    ])('rejects the malformed address or unsupported wrapper %j', (ip) => {
        expect(nativeIsIPv6(ip)).toBe(false);
        expect(isValidIPv6(ip)).toBe(false);
    });

    it.each(['0', '3', 'eth0', 'en0', 'pvc1.3', 'veth_1', 'eth-0', 'eth~0', 'eth0:1', '25eth0'])(
        'accepts the literal zone identifier %s',
        (zone) => {
            for (const address of ['fe80::1234', 'ff02::1', '::ffff:192.0.2.1']) {
                expect(isValidIPv6(address + '%' + zone)).toBe(true);
            }
        }
    );

    it.each([
        '',
        '%eth0',
        'eth%0',
        'eth 0',
        'eth0/64',
        '[eth0]',
        'eth0\\',
        'eth0?query',
        'eth0#fragment',
        'eth0\u0000',
        'ｅｔｈ０',
        '接口',
    ])('rejects an empty or unsupported zone identifier %j', (zone) => {
        expect(isValidIPv6('fe80::1%' + zone)).toBe(false);
    });

    it.each(['%eth0', 'not-an-address%3', 'fe80:::1%eth0', '192.0.2.1%eth0'])(
        'still validates the address before the zone in %s',
        (ip) => {
            expect(isValidIPv6(ip)).toBe(false);
        }
    );

    it('checks zone syntax without resolving interfaces or enforcing address scope', () => {
        expect(isValidIPv6('fe80::1%not-an-installed-interface')).toBe(true);
        expect(isValidIPv6('2001:db8::1%3')).toBe(true);
    });

    it('leaves uppercase letters, leading zeros, and the literal zone unchanged', () => {
        const ip = 'FE80:0000:0000:0000:0000:0000:0000:0001%ETH_0';
        expect(isValidIPv6(ip)).toBe(true);
        expect(ip).toBe('FE80:0000:0000:0000:0000:0000:0000:0001%ETH_0');
    });

    it.each([
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'a number', value: 1234 },
        { name: 'a bigint', value: 1234n },
        { name: 'a boolean', value: true },
        { name: 'NaN', value: NaN },
        { name: 'Infinity', value: Infinity },
        { name: 'a symbol', value: Symbol('ip') },
        { name: 'an object', value: {} },
        { name: 'an array', value: [] },
        { name: 'a boxed string', value: new String('::1') },
        { name: 'a string-coercible object', value: { toString: (): string => '::1' } },
    ])('rejects $name supplied at runtime without coercion', ({ value }) => {
        expect(Reflect.apply(isValidIPv6, undefined, [value])).toBe(false);
    });

    it('accepts a string and returns a plain boolean', () => {
        expectTypeOf(isValidIPv6).toEqualTypeOf<(ip: string) => boolean>();
    });

    it('exposes the same validator through the package entry point', () => {
        expect(publicIsValidIPv6).toBe(isValidIPv6);
        expectTypeOf(publicIsValidIPv6).toEqualTypeOf<(ip: string) => boolean>();
        expect(publicIsValidIPv6('::1')).toBe(true);
        expect(publicIsValidIPv6('::ffff:192.0.2.1')).toBe(true);
        expect(publicIsValidIPv6('2001::db8::1')).toBe(false);
    });
});

describe('isValidIPv6 input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from ip',
        (whitespace) => {
            const value = '2001:0db8:0000:0000:0000:0000:0000:0001';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidIPv6(candidate)).toBe(true);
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
        ['2001:0db8:0000:0000:0000:0000:0000:0001'],
        new String('2001:0db8:0000:0000:0000:0000:0000:0001'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string ip (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidIPv6, undefined, [value])).toBe(false);
    });
});
