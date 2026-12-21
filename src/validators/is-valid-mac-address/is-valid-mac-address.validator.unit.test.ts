import { describe, expect, expectTypeOf, it } from 'vitest';
import { isValidMacAddress as publicIsValidMacAddress } from '../../../index.ts';
import { isValidMacAddress } from './is-valid-mac-address.validator.ts';

describe('isValidMacAddress', () => {
    it.each([
        ['colon-separated octets', '02:1A:2B:3C:4D:5E'],
        ['hyphen-separated octets', '02-1a-2b-3c-4d-5e'],
        ['dotted groups', '021a.2B3C.4d5E'],
        ['unseparated hexadecimal digits', '021a2B3c4D5e'],
        ['all-zero address', '00:00:00:00:00:00'],
        ['broadcast address', 'FF:FF:FF:FF:FF:FF'],
        ['multicast address', '01:00:5e:00:00:01'],
    ])('accepts %s (%s)', (_name, address) => {
        expect(isValidMacAddress(address)).toBe(true);
    });

    it.each([
        '',
        '02:1a-2b:3c:4d:5e',
        '02-1a-2b-3c:4d-5e',
        '021a.2b3c-4d5e',
        '02::1a:2b:3c:4d:5e',
        '02:1a:2b:3c:4d:5e:',
        '02:1a:2b:3c:4d',
        '02:1a:2b:3c:4d:5e:6f',
        '2:1a:2b:3c:4d:5e',
        '002:1a:2b:3c:4d:5e',
        '02.1a.2b.3c.4d.5e',
        '021a:2b3c:4d5e',
        '021a-2b3c-4d5e',
        '021.a2b3c.4d5e',
        '021a2b3c4d5',
        '021a2b3c4d5e6',
        '02:1a:2b:ff:fe:3c:4d:5e',
        '021a2bfffe3c4d5e',
        '02:1a:2b:3c:4d:5g',
        '021a.2b3c.4d5g',
        '02 1a 2b 3c 4d 5e',
        '０２:1a:2b:3c:4d:5e',
        '02–1a–2b–3c–4d–5e',
        '0x021a2b3c4d5e',
        '02:1a:2b:3c:4d:5e/48',
    ])('rejects the malformed or unsupported notation %j', (address) => {
        expect(isValidMacAddress(address)).toBe(false);
    });

    it.each([
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'number', value: 123456789012 },
        { name: 'symbol', value: Symbol('mac address') },
        { name: 'array', value: ['021a2b3c4d5e'] },
        { name: 'boxed string', value: new String('021a2b3c4d5e') },
    ])('returns false without coercing a non-string runtime $name', ({ value }) => {
        expect(Reflect.apply(isValidMacAddress, undefined, [value])).toBe(false);
    });

    it('exports the boolean validator from the package entry point', () => {
        expect(publicIsValidMacAddress).toBe(isValidMacAddress);
        expectTypeOf(publicIsValidMacAddress).toEqualTypeOf<(address: string) => boolean>();
    });
});

describe('isValidMacAddress input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from address',
        (whitespace) => {
            const value = '02:1A:2B:3C:4D:5E';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidMacAddress(candidate)).toBe(true);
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
        ['02:1A:2B:3C:4D:5E'],
        new String('02:1A:2B:3C:4D:5E'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string address (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidMacAddress, undefined, [value])).toBe(false);
    });
});
