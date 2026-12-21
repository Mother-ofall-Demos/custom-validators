import { describe, expect, expectTypeOf, it } from 'vitest';
import {
    isValidPassportNumber as publicIsValidPassportNumber,
    PASSPORT_COUNTRIES as publicPassportCountries,
    PASSPORT_NUMBER_FORMATS as publicPassportFormats,
    type PassportCountry as PublicPassportCountry,
    type PassportNumberFormat as PublicPassportNumberFormat,
} from '../../../index.ts';
import { PASSPORT_COUNTRIES } from '../../enums/passport-countries.enum.ts';
import type { PassportCountry } from '../../enums/passport-countries.enum.ts';
import { PASSPORT_NUMBER_FORMATS } from '../../enums/passport-number-formats.enum.ts';
import type { PassportNumberFormat } from '../../types/passport-number-formats.type.ts';
import { isValidPassportNumber } from './is-valid-passport-number.validator.ts';

// Synthetic strings independently chosen from the documented profiles in docs/PASSPORTS.md.
// None of these fixtures assert that a passport was issued or identify a real holder.
const NATIONAL_EXAMPLES = [
    { country: 'AU', value: 'A1234567' },
    { country: 'AU', value: 'PA1234567' },
    { country: 'BR', value: 'AB123456' },
    { country: 'CA', value: 'AB123456' },
    { country: 'CA', value: 'A123456BC' },
    { country: 'DE', value: 'C01X00T47' },
    { country: 'DE', value: 'CFFFFFFFF' },
    { country: 'DE', value: 'C00000000' },
    { country: 'DE', value: 'A1234567' },
    { country: 'ES', value: 'ABC123456' },
    { country: 'ES', value: 'PAO123456' },
    { country: 'FR', value: '12AB12345' },
    { country: 'GB', value: '123456789' },
    { country: 'GB', value: '000000000' },
    { country: 'GR', value: 'AB1234567' },
    { country: 'IT', value: 'AA1234567' },
    { country: 'JP', value: 'TK1234567' },
    { country: 'KR', value: 'M12345678' },
    { country: 'KR', value: 'M123A4567' },
    { country: 'LT', value: '12345678' },
    { country: 'NL', value: 'NX1234567' },
    { country: 'NL', value: 'NX0000000' },
    { country: 'NL', value: 'NNXXXXXX1' },
    { country: 'SG', value: 'E1234567A' },
    { country: 'TT', value: '123456' },
    { country: 'TT', value: 'T123456' },
    { country: 'TT', value: 'B1234567' },
    { country: 'TT', value: 'TA123456' },
    { country: 'US', value: '123456789' },
    { country: 'US', value: 'A12345678' },
    { country: 'US', value: 'C12345678' },
    { country: 'US', value: 'X12345678' },
    { country: 'US', value: 'Y12345678' },
    { country: 'US', value: 'Z12345678' },
] as const;

describe('isValidPassportNumber', () => {
    it.each(NATIONAL_EXAMPLES)(
        'accepts the documented $country shape $value',
        ({ country, value }) => {
            expect(isValidPassportNumber(value, country)).toBe(true);
            expect(isValidPassportNumber(value.toLowerCase(), country.toLowerCase())).toBe(true);
        }
    );

    it.each([
        { country: 'AU', value: 'A123456' },
        { country: 'AU', value: 'ABC1234567' },
        { country: 'AU', value: '123456789' },
        { country: 'BR', value: 'A1234567' },
        { country: 'BR', value: 'ABC123456' },
        { country: 'CA', value: 'A1234567' },
        { country: 'CA', value: 'A12345BC' },
        { country: 'CA', value: 'A123456B1' },
        { country: 'CA', value: 'AB1234567' },
        { country: 'DE', value: 'C01O00T47' },
        { country: 'DE', value: 'D01X00T47' },
        { country: 'DE', value: '101X00T47' },
        { country: 'DE', value: '123456789' },
        { country: 'DE', value: 'A12345678' },
        { country: 'ES', value: 'AB1234567' },
        { country: 'ES', value: 'PA0123456' },
        { country: 'FR', value: 'AB1212345' },
        { country: 'FR', value: '12A123456' },
        { country: 'GB', value: 'A12345678' },
        { country: 'GB', value: '12345678' },
        { country: 'GB', value: '1234567890' },
        { country: 'GR', value: 'A12345678' },
        { country: 'GR', value: 'AB123456' },
        { country: 'IT', value: '121234567' },
        { country: 'IT', value: 'AA123456' },
        { country: 'JP', value: 'TK123456' },
        { country: 'JP', value: 'T12345678' },
        { country: 'KR', value: 'S12345678' },
        { country: 'KR', value: 'M12A34567' },
        { country: 'KR', value: 'M1234567A' },
        { country: 'LT', value: 'A1234567' },
        { country: 'LT', value: '123456789' },
        { country: 'NL', value: 'OX1234567' },
        { country: 'NL', value: 'N01234567' },
        { country: 'NL', value: 'NX123456O' },
        { country: 'NL', value: 'NX123456A' },
        { country: 'NL', value: 'NX12O4567' },
        { country: 'SG', value: 'S1234567A' },
        { country: 'SG', value: 'E12345678' },
        { country: 'SG', value: 'E1234567A0' },
        { country: 'TT', value: '12345' },
        { country: 'TT', value: '1234567' },
        { country: 'TT', value: 'A12345' },
        { country: 'TT', value: 'ABC123456' },
        { country: 'US', value: 'AB1234567' },
        { country: 'US', value: '12345678' },
        { country: 'US', value: 'A123456789' },
    ])('rejects $value for profiled $country instead of falling back', ({ country, value }) => {
        expect(isValidPassportNumber(value, country)).toBe(false);
    });

    it.each(Object.keys(PASSPORT_COUNTRIES))(
        'handles the recognized country/territory code %s',
        (country) => {
            const example = NATIONAL_EXAMPLES.find((fixture) => fixture.country === country);
            const value = example?.value ?? 'AB12345678901234567890';

            expect(isValidPassportNumber(value, country)).toBe(true);
            expect(isValidPassportNumber(value.toLowerCase(), country.toLowerCase())).toBe(true);
            expect(isValidPassportNumber('', country)).toBe(false);
            expect(isValidPassportNumber('ABC-123', country)).toBe(false);
        }
    );

    it.each(['AF', 'CN', 'IN', 'NZ', 'PS', 'TW', 'XK', 'ZA'] as const)(
        'uses only a broad format check for unprofiled %s',
        (country) => {
            expect(PASSPORT_NUMBER_FORMATS[country]).toBeUndefined();
            for (const value of ['A', '0', '0000', 'ABC', '123456789012345', 'A'.repeat(1000)]) {
                expect(isValidPassportNumber(value, country), value).toBe(true);
            }
        }
    );

    it('applies the issuing-country rule rather than inferring a country from the number', () => {
        expect(isValidPassportNumber('AB123456', 'BR')).toBe(true);
        expect(isValidPassportNumber('AB123456', 'US')).toBe(false);
        expect(isValidPassportNumber('AB123456', 'AF')).toBe(true);
    });

    it.each([' ', '\t', '\n', '\r', '\u00a0', '\ufeff'])(
        'trims surrounding whitespace %j on both inputs without changing the originals',
        (whitespace) => {
            const number = whitespace + 'ab123456' + whitespace;
            const country = whitespace + 'ca' + whitespace;

            expect(isValidPassportNumber(number, country)).toBe(true);
            expect(number).toBe(whitespace + 'ab123456' + whitespace);
            expect(country).toBe(whitespace + 'ca' + whitespace);
            expect(isValidPassportNumber(whitespace + 'a' + whitespace, 'af')).toBe(true);
        }
    );

    it('preserves leading zeros and distinguishes the number from its MRZ check digit', () => {
        expect(isValidPassportNumber('000000001', 'US')).toBe(true);
        expect(isValidPassportNumber('1', 'US')).toBe(false);
        expect(isValidPassportNumber('0000000017', 'US')).toBe(false);
        expect(isValidPassportNumber('L898902C3<', 'GB')).toBe(false);
    });

    it.each([
        { name: 'an empty number', value: '' },
        { name: 'only whitespace', value: ' \t\n ' },
        { name: 'an internal space', value: 'AB 123456' },
        { name: 'an internal tab', value: 'AB\t123456' },
        { name: 'an internal newline', value: 'AB\n123456' },
        { name: 'a hyphen', value: 'AB-123456' },
        { name: 'a slash', value: 'AB/123456' },
        { name: 'a decimal point', value: 'AB.123456' },
        { name: 'an underscore', value: 'AB_123456' },
        { name: 'an MRZ filler', value: 'AB123456<' },
        { name: 'a complete MRZ line', value: 'P<UTOERIKSSON<<ANNA<MARIA<<<<<<<<<<<<<<<<<<<' },
        { name: 'an internal nonbreaking space', value: 'AB\u00a0123456' },
        { name: 'a zero-width space', value: '\u200bAB123456' },
        { name: 'a next-line character', value: '\u0085AB123456' },
        { name: 'a null character', value: 'AB123456\u0000' },
        { name: 'full-width letters', value: '\uff21\uff22123456' },
        { name: 'a full-width digit', value: 'AB\uff1112345' },
        { name: 'an Arabic-Indic digit', value: 'AB\u066112345' },
        { name: 'a Greek lookalike', value: '\u0391B123456' },
        { name: 'a Cyrillic lookalike', value: '\u0410B123456' },
        { name: 'a long s that uppercases to ASCII S', value: '\u017fB123456' },
        { name: 'a dotless i that uppercases to ASCII I', value: '\u0131B123456' },
        { name: 'a combining mark', value: 'A\u0301B123456' },
        { name: 'an emoji', value: '\ud83d\udec2123456' },
        { name: 'a lone surrogate', value: 'AB123456\ud800' },
    ])('rejects $name for national and fallback validation', ({ value }) => {
        expect(isValidPassportNumber(value, 'BR')).toBe(false);
        expect(isValidPassportNumber(value, 'AF')).toBe(false);
    });

    it.each([
        '',
        ' ',
        'U',
        'USA',
        'GBR',
        'Greece',
        'UK',
        'EL',
        'ZZ',
        'XX',
        'XA',
        'X1',
        '12',
        'U S',
        'U-S',
        'U\tS',
        'U\nS',
        'U\u200bS',
        'U\u017f',
        '\uff35\uff33',
        'toString',
        'constructor',
        '__proto__',
    ])('rejects unsupported or malformed issuing-country code %j', (country) => {
        expect(isValidPassportNumber('A12345678', country)).toBe(false);
    });

    it.each<{ name: string; value: unknown }>([
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'a number', value: 123456789 },
        { name: 'a bigint', value: 123456789n },
        { name: 'a boolean', value: false },
        { name: 'a symbol', value: Symbol('US') },
        { name: 'a boxed string', value: new String('US') },
        { name: 'an array', value: ['US'] },
        { name: 'an object with a trim method', value: { trim: () => 'US' } },
    ])('returns false for $name supplied at runtime in either argument', ({ value }) => {
        expect(Reflect.apply(isValidPassportNumber, undefined, [value, 'US'])).toBe(false);
        expect(Reflect.apply(isValidPassportNumber, undefined, ['A12345678', value])).toBe(false);
    });

    it('requires an issuing-country argument at runtime', () => {
        expect(Reflect.apply(isValidPassportNumber, undefined, ['A12345678'])).toBe(false);
    });

    it('declares two string parameters and returns a plain boolean', () => {
        expectTypeOf(isValidPassportNumber).toEqualTypeOf<
            (passportNumber: string, countryCode: string) => boolean
        >();
    });

    it('publishes all ISO countries/territories plus the documented XK extension', () => {
        expect(Object.keys(PASSPORT_COUNTRIES)).toHaveLength(250);
        for (const country of ['AQ', 'AX', 'BQ', 'CW', 'PS', 'SX', 'SS', 'TW', 'US', 'VA', 'XK']) {
            expect(Object.hasOwn(PASSPORT_COUNTRIES, country), country).toBe(true);
        }
        for (const [code, name] of Object.entries(PASSPORT_COUNTRIES)) {
            expect(code).toMatch(/^[A-Z]{2}$/);
            expect(name.length).toBeGreaterThan(0);
        }
    });

    it('provides source and scope metadata for every deterministic national profile', () => {
        expect(Object.keys(PASSPORT_NUMBER_FORMATS)).toEqual([
            'AU',
            'BR',
            'CA',
            'DE',
            'ES',
            'FR',
            'GB',
            'GR',
            'IT',
            'JP',
            'KR',
            'LT',
            'NL',
            'SG',
            'TT',
            'US',
        ]);
        for (const [country, format] of Object.entries(PASSPORT_NUMBER_FORMATS)) {
            expect(Object.hasOwn(PASSPORT_COUNTRIES, country)).toBe(true);
            expect(NATIONAL_EXAMPLES.some((example) => example.country === country)).toBe(true);
            expect(format.pattern.flags).toBe('');
            expect(format.scope.length).toBeGreaterThan(0);
            expect(['authority', 'reference', 'mixed']).toContain(format.sourceKind);
            expect(format.sources.length).toBeGreaterThan(0);
            for (const source of format.sources) {
                expect(new URL(source).protocol).toBe('https:');
            }
        }
    });

    it('exposes the validator, metadata, and types through the public entry point', () => {
        expect(publicIsValidPassportNumber).toBe(isValidPassportNumber);
        expect(publicPassportCountries).toBe(PASSPORT_COUNTRIES);
        expect(publicPassportFormats).toBe(PASSPORT_NUMBER_FORMATS);
        expectTypeOf<PublicPassportCountry>().toEqualTypeOf<PassportCountry>();
        expectTypeOf<PublicPassportNumberFormat>().toEqualTypeOf<PassportNumberFormat>();
        expectTypeOf<PassportCountry>().extract<'US' | 'XK'>().toEqualTypeOf<'US' | 'XK'>();
        expectTypeOf<PassportCountry>().extract<'ZZ'>().toEqualTypeOf<never>();
        expect(publicIsValidPassportNumber('A12345678', 'US')).toBe(true);
        expect(publicIsValidPassportNumber('ABC', 'US')).toBe(false);
    });
});

describe('isValidPassportNumber input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from passportNumber',
        (whitespace) => {
            const value = 'A12345678';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidPassportNumber(candidate, 'US')).toBe(true);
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
        ['A12345678'],
        new String('A12345678'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string passportNumber (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidPassportNumber, undefined, [value, 'US'])).toBe(false);
    });
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from countryCode',
        (whitespace) => {
            const value = 'US';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidPassportNumber('A12345678', candidate)).toBe(true);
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
        ['US'],
        new String('US'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string countryCode (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidPassportNumber, undefined, ['A12345678', value])).toBe(false);
    });
});
