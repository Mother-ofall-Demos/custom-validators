import { describe, expect, expectTypeOf, it } from 'vitest';
import { isValidCidr } from './is-valid-cidr.validator.ts';

describe('isValidCidr', () => {
    it.each([
        '0.0.0.0/0',
        '192.0.2.0/24',
        '192.0.2.1/24',
        '255.255.255.255/32',
        '::/0',
        '2001:db8::/64',
        '2001:DB8::1/64',
        '2001:0db8:0000:0000:0000:0000:0000:0001/128',
        '::1/128',
        '::ffff:192.0.2.1/96',
        'fe80::1%eth0/64',
    ])('accepts the supported address/prefix form %s without requiring zero host bits', (cidr) => {
        expect(isValidCidr(cidr)).toBe(true);
    });

    it.each([
        { address: '192.0.2.1', bits: 32 },
        { address: '2001:db8::1', bits: 128 },
        { address: '::ffff:192.0.2.1', bits: 128 },
    ])(
        'accepts exactly the prefix lengths from zero through $bits for $address',
        ({ address, bits }) => {
            for (let prefix = 0; prefix <= 129; prefix++) {
                const cidr = `${address}/${prefix}`;
                expect(isValidCidr(cidr), cidr).toBe(prefix <= bits);
            }
        }
    );

    it.each(['00', '024', '00032', '0'.repeat(1000) + '24'])(
        'accepts leading zeros in the decimal prefix %j',
        (prefix) => {
            expect(isValidCidr('192.0.2.1/' + prefix)).toBe(true);
            expect(isValidCidr('2001:db8::1/' + prefix)).toBe(true);
        }
    );

    it.each([
        '',
        ' ',
        '\t',
        '\n',
        ' 24',
        '\u00a024',
        '2 4',
        '-1',
        '-0',
        '+24',
        '24.0',
        '24.5',
        '.5',
        '2e1',
        '0x10',
        '0b10000',
        '0o20',
        'NaN',
        'Infinity',
        '255.255.255.0',
        '２４',
        '٢٤',
        '24\u0000',
        '129',
        '9'.repeat(1000),
    ])('rejects the empty, nondecimal, or out-of-range prefix %j for both families', (prefix) => {
        expect(isValidCidr('192.0.2.1/' + prefix)).toBe(false);
        expect(isValidCidr('2001:db8::1/' + prefix)).toBe(false);
    });

    it.each([
        '',
        '192.0.2.1',
        '2001:db8::1',
        '/24',
        '/',
        '192.0.2.1/24/',
        '192.0.2.1//24',
        '192.0.2.1/24/1',
        '192.0.2.1／24',
        'example.com/24',
        '256.0.2.1/24',
        '192..2.1/24',
        '2001::db8::1/64',
        '::ffff:192.0.02.1/96',
        'fe80::1%/64',
        '[::1]/128',
        '[::1]:443/128',
        '192.0.2.1:80/24',
        'http://192.0.2.1/24',
    ])('rejects the malformed address or unsupported wrapper %j', (cidr) => {
        expect(isValidCidr(cidr)).toBe(false);
    });

    it.each([
        '001.002.003.004/24',
        ' 192 .0.2.1 /24',
        '0xC0.0.2.1/24',
        '+192.0.2.1/24',
        '1e-1.2.3.4/24',
    ])('preserves the existing permissive IPv4 address rules for %j', (cidr) => {
        expect(isValidCidr(cidr)).toBe(true);
    });

    it.each([{ split: () => [undefined, '24'] }, { split: () => ['192.0.2.1', undefined] }])(
        "rejects non-string parts returned by a runtime input's split method",
        (value) => {
            expect(Reflect.apply(isValidCidr, undefined, [value])).toBe(false);
        }
    );

    it('accepts a string and returns a plain boolean', () => {
        expectTypeOf(isValidCidr).toEqualTypeOf<(cidr: string) => boolean>();
    });
});

describe('isValidCidr input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from cidr',
        (whitespace) => {
            const value = '192.0.2.0/24';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidCidr(candidate)).toBe(true);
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
        ['192.0.2.0/24'],
        new String('192.0.2.0/24'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string cidr (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidCidr, undefined, [value])).toBe(false);
    });
});
