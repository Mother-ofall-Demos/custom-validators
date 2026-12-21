import { isIP } from 'node:net';
import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import { isValidPrivateIp as publicIsValidPrivateIp } from '../../../index.ts';
import { isValidPrivateIp } from './is-valid-private-ip.validator.ts';

type RuntimeIpCase = { name: string; value: unknown };

// RFC 1918 and RFC 4193 range boundaries; these fixtures assert membership, not issuance.
const PRIVATE_ADDRESSES = [
    '10.0.0.0',
    '10.0.0.1',
    '10.123.45.67',
    '10.255.255.255',
    '172.16.0.0',
    '172.16.0.1',
    '172.20.123.45',
    '172.31.255.255',
    '192.168.0.0',
    '192.168.0.1',
    '192.168.123.45',
    '192.168.255.255',
    'fc00::',
    'FC00:0000:0000:0000:0000:0000:0000:0001',
    'fcff:ffff:ffff:ffff:ffff:ffff:ffff:ffff',
    'fd00::',
    'fd12:3456:789a::1',
    'Fd12:3456:789A:0000:0000:0000:0000:0001',
    'fdff:ffff:ffff:ffff:ffff:ffff:ffff:ffff',
    'fc00::192.0.2.1',
    'fd00::255.255.255.255',
    'fd00:1:2:3:4:5:192.0.2.1',
    '::ffff:10.0.0.1',
    '::FFFF:172.16.0.1',
    '::ffff:192.168.1.1',
    '::ffff:c0a8:101',
    '0:0:0:0:0:ffff:192.168.1.1',
    '0000:0000:0000:0000:0000:FFFF:C0A8:0101',
] as const;

const NON_PRIVATE_ADDRESSES = [
    '9.255.255.255',
    '11.0.0.0',
    '172.15.255.255',
    '172.32.0.0',
    '192.167.255.255',
    '192.169.0.0',
    '8.8.8.8',
    '1.1.1.1',
    '0.0.0.0',
    '0.0.0.1',
    '100.64.0.0',
    '100.127.255.255',
    '127.0.0.1',
    '127.255.255.255',
    '169.254.0.1',
    '192.0.0.1',
    '192.0.2.1',
    '198.18.0.1',
    '198.51.100.1',
    '203.0.113.1',
    '224.0.0.1',
    '240.0.0.1',
    '255.255.255.255',
    'fbff:ffff:ffff:ffff:ffff:ffff:ffff:ffff',
    'fe00::',
    'fc::1',
    'fd::1',
    'fc0::1',
    'fd0::1',
    '::',
    '::1',
    'fe80::1',
    'febf:ffff:ffff:ffff:ffff:ffff:ffff:ffff',
    'fec0::1',
    'ff02::1',
    '2001:db8::1',
    '2001:4860:4860::8888',
    '::ffff:8.8.8.8',
    '::ffff:127.0.0.1',
    '::ffff:169.254.1.1',
    '::ffff:100.64.0.1',
    '::192.168.1.1',
    '::c0a8:101',
    '::ffff:0:192.168.1.1',
    '::1:ffff:c0a8:101',
    '2001:db8::192.168.1.1',
    '64:ff9b::192.168.1.1',
    '2002:c0a8:101::',
    'ffff:ffff:ffff:ffff:ffff:ffff:ffff:ffff',
] as const;

describe('isValidPrivateIp', () => {
    it.each(PRIVATE_ADDRESSES)('accepts private range member %s', (ip) => {
        expect(isIP(ip)).not.toBe(0);
        expect(isValidPrivateIp(ip)).toBe(true);
    });

    it.each(NON_PRIVATE_ADDRESSES)(
        'rejects valid address %s outside the supported ranges',
        (ip) => {
            expect(isIP(ip)).not.toBe(0);
            expect(isValidPrivateIp(ip)).toBe(false);
        }
    );

    it.each([
        { first: 10, second: 0, expected: true },
        { first: 10, second: 255, expected: true },
        { first: 172, second: 15, expected: false },
        { first: 172, second: 16, expected: true },
        { first: 172, second: 31, expected: true },
        { first: 172, second: 32, expected: false },
        { first: 192, second: 167, expected: false },
        { first: 192, second: 168, expected: true },
        { first: 192, second: 169, expected: false },
    ])(
        'classifies every third and fourth octet at $first.$second',
        ({ first, second, expected }) => {
            for (let octet = 0; octet <= 255; octet++) {
                expect(isValidPrivateIp(`${first}.${second}.${octet}.0`)).toBe(expected);
                expect(isValidPrivateIp(`${first}.${second}.255.${octet}`)).toBe(expected);
            }
        }
    );

    it('matches exactly the 172.16–31 and 192.168 second-octet ranges', () => {
        for (let second = 0; second <= 255; second++) {
            expect(isValidPrivateIp(`172.${second}.0.1`)).toBe(second >= 16 && second <= 31);
            expect(isValidPrivateIp(`192.${second}.0.1`)).toBe(second === 168);
        }
    });

    it('matches only fc and fd across every possible leading IPv6 byte', () => {
        for (let byte = 0; byte <= 255; byte++) {
            const group = byte.toString(16).padStart(2, '0') + '00';
            expect(isValidPrivateIp(group + '::1'), group).toBe(byte === 252 || byte === 253);
        }
    });

    it.each([
        { decimal: '9.255.255.255', hexadecimal: '09ff:ffff', expected: false },
        { decimal: '10.0.0.0', hexadecimal: '0a00:0000', expected: true },
        { decimal: '10.255.255.255', hexadecimal: '0aff:ffff', expected: true },
        { decimal: '11.0.0.0', hexadecimal: '0b00:0000', expected: false },
        { decimal: '172.15.255.255', hexadecimal: 'ac0f:ffff', expected: false },
        { decimal: '172.16.0.0', hexadecimal: 'ac10:0000', expected: true },
        { decimal: '172.31.255.255', hexadecimal: 'ac1f:ffff', expected: true },
        { decimal: '172.32.0.0', hexadecimal: 'ac20:0000', expected: false },
        { decimal: '192.167.255.255', hexadecimal: 'c0a7:ffff', expected: false },
        { decimal: '192.168.0.0', hexadecimal: 'c0a8:0000', expected: true },
        { decimal: '192.168.255.255', hexadecimal: 'c0a8:ffff', expected: true },
        { decimal: '192.169.0.0', hexadecimal: 'c0a9:0000', expected: false },
    ])(
        'classifies mapped spellings of $decimal identically',
        ({ decimal, hexadecimal, expected }) => {
            for (const tail of [decimal, hexadecimal]) {
                for (const prefix of ['::ffff:', '0::FFFF:', '0:0:0:0:0:ffff:']) {
                    const ip = prefix + tail;
                    expect(isIP(ip), ip).toBe(6);
                    expect(isValidPrivateIp(ip), ip).toBe(expected);
                }
            }
        }
    );

    it.each([
        '',
        '10',
        '10.1',
        '10.0.1',
        '10.0.0.1.2',
        '10..0.1',
        '10.0.0.',
        '10.0.0.256',
        '256.168.1.1',
        '010.0.0.1',
        '10.00.0.1',
        '192.168.01.1',
        '+10.0.0.1',
        '10.0.0.-0',
        '0x0a.0.0.1',
        '0b1010.0.0.1',
        '0o12.0.0.1',
        '1e1.0.0.1',
        '10.0.1e-1.1',
        '167772161',
        '10.0.0.NaN',
        '10.0.0.Infinity',
        '10.\t0.0.1',
        '10.0.0.1\u0000',
        '１０.0.0.1',
        '١٠.0.0.1',
        '10。0.0.1',
        'ｆｄ00::1',
        'fd00：：1',
        'fd00::g',
        'fd00::12345',
        'fd00::1::2',
        'fd00:::1',
        'fd00:0:0:0:0:0:1',
        'fd00:0:0:0:0:0:0:0:1',
        'fd00:0:0:0:0:0:0::1',
        '::ffff:192.168.01.1',
        '::ffff:192.168.1.256',
        '::ffff:192.168.1',
        '::ffff:192.168.1.1:80',
        'fd00::1%eth0',
        'fd00::1%3',
        '::ffff:10.0.0.1%eth0',
        '10.0.0.1%eth0',
        '10.0.0.1/8',
        'fd00::1/7',
        '[fd00::1]',
        '[fd00::1]:80',
        '10.0.0.1:80',
        'http://10.0.0.1',
        'http://[fd00::1]',
        'localhost',
    ])('rejects malformed syntax or unsupported representation %j', (ip) => {
        expect(isValidPrivateIp(ip)).toBe(false);
    });

    it.each<RuntimeIpCase>([
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'a number', value: 10 },
        { name: 'a bigint', value: 10n },
        { name: 'a boolean', value: true },
        { name: 'a Symbol', value: Symbol('ip') },
        { name: 'a plain object', value: {} },
        { name: 'an array', value: [] },
        { name: 'a boxed string', value: new String('10.0.0.1') },
    ])('returns false for the non-string runtime input $name', ({ value }) => {
        expect(Reflect.apply(isValidPrivateIp, undefined, [value])).toBe(false);
    });

    it('rejects non-string runtime inputs without invoking their conversion methods', () => {
        const toString = vi.fn(() => {
            throw new Error('Unexpected conversion');
        });
        expect(Reflect.apply(isValidPrivateIp, undefined, [{ toString }])).toBe(false);
        expect(toString).not.toHaveBeenCalled();
    });

    it('preserves input spelling and gives consistent results across repeated calls', () => {
        const ip = 'FD12:3456:789A::0001';
        for (let call = 0; call < 3; call++) {
            expect(isValidPrivateIp(ip)).toBe(true);
            expect(isValidPrivateIp('2001:db8::1')).toBe(false);
        }
        expect(ip).toBe('FD12:3456:789A::0001');
    });

    it('exports a plain boolean validator from the package entry point', () => {
        expect(publicIsValidPrivateIp).toBe(isValidPrivateIp);
        expect(publicIsValidPrivateIp('192.168.1.1')).toBe(true);
        expect(publicIsValidPrivateIp('8.8.8.8')).toBe(false);
        expectTypeOf(publicIsValidPrivateIp).toEqualTypeOf<(ip: string) => boolean>();
    });
});

describe('isValidPrivateIp input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from ip',
        (whitespace) => {
            const value = '10.0.0.1';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidPrivateIp(candidate)).toBe(true);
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
        ['10.0.0.1'],
        new String('10.0.0.1'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string ip (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidPrivateIp, undefined, [value])).toBe(false);
    });
});
