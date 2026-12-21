import { describe, expect, expectTypeOf, it } from 'vitest';
import { isValidIbanCountryCode } from './is-valid-iban-country-code.validator.ts';

describe('isValidIbanCountryCode', () => {
    it.each([
        { name: 'Germany', value: 'DE' },
        { name: 'the United Kingdom', value: 'GB' },
        { name: 'Greece', value: 'GR' },
        { name: 'Norway', value: 'NO' },
        { name: 'Kosovo', value: 'XK' },
        { name: 'Yemen', value: 'YE' },
    ])('accepts the supported uppercase code for $name', ({ value }) => {
        expect(isValidIbanCountryCode(value)).toBe(true);
    });

    it.each([
        { name: 'an empty string', value: '' },
        { name: 'an unknown country code', value: 'ZZ' },
        { name: 'an unsupported country code', value: 'US' },
        { name: 'a lowercase code', value: 'de' },
        { name: 'a mixed-case code', value: 'De' },
        { name: 'one letter', value: 'D' },
        { name: 'three letters', value: 'DEU' },
        { name: 'digits', value: '00' },
        { name: 'a letter and digit', value: 'D0' },
        { name: 'only spaces', value: '  ' },
        { name: 'an internal space', value: 'D E' },
        { name: 'a hyphen', value: 'D-E' },
        { name: 'a Unicode dash', value: 'D\u2013E' },
        { name: 'full-width letters', value: '\uff24\uff25' },
        { name: 'a non-ASCII letter', value: '\u00c9S' },
        { name: 'a complete IBAN', value: 'DE89370400440532013000' },
    ])('rejects $name without normalization', ({ value }) => {
        expect(isValidIbanCountryCode(value)).toBe(false);
    });

    it.each(['toString', 'constructor', 'hasOwnProperty', '__proto__'])(
        'returns true for the inherited property "%s"',
        (value) => {
            expect(isValidIbanCountryCode(value)).toBe(true);
        }
    );

    it('accepts a string and returns a plain boolean', () => {
        expectTypeOf(isValidIbanCountryCode).toEqualTypeOf<(countryCode: string) => boolean>();
    });
});

describe('isValidIbanCountryCode input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from countryCode',
        (whitespace) => {
            const value = 'DE';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidIbanCountryCode(candidate)).toBe(true);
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
        ['DE'],
        new String('DE'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string countryCode (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidIbanCountryCode, undefined, [value])).toBe(false);
    });
});
