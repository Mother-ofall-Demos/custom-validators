import { describe, expect, expectTypeOf, it } from 'vitest';
import { isValidIsin as publicIsValidIsin } from '../../../index.ts';
import { isValidIsin } from './is-valid-isin.validator.ts';

// Published examples, independently verified with python-stdnum's ISIN module:
// https://arthurdejong.org/python-stdnum/doc/1.20/stdnum.isin
// https://github.com/arthurdejong/python-stdnum/blob/master/tests/test_isin.doctest
const VALID_ISINS = [
    'US0378331005',
    'GB00BYXJL758',
    'AU000000AAI6',
    'AU0000WBCZZ3',
    'CNE100001M79',
    'US36962GXS82',
    'DE000A0G9FM3',
    'IE00B4WPHX27',
    'XS0110106365',
    'XF0000C14922',
] as const;

describe('isValidIsin', () => {
    it.each(VALID_ISINS)('accepts the published checksum example %s', (isin) => {
        expect(isValidIsin(isin)).toBe(true);
    });

    it.each(VALID_ISINS)('rejects every incorrect final check digit for %s', (isin) => {
        for (let digit = 0; digit <= 9; digit++) {
            const candidate = isin.slice(0, -1) + String(digit);
            expect(isValidIsin(candidate), candidate).toBe(String(digit) === isin.slice(-1));
        }
    });

    // Arithmetic-only fixtures independently calculated with stdnum.isin.calc_check_digit.
    // They do not assert issuance, prefix registration, or a valid domestic identifier.
    it.each([
        { name: 'a zero-filled national identifier', value: 'US0000000002' },
        { name: 'the lowest letter value A', value: 'AA0000000006' },
        { name: 'a prefix with no registry lookup', value: 'ZZ0000000008' },
        { name: 'an entirely alphabetic national identifier', value: 'AAABCDEFGHI3' },
        { name: 'the highest letter value Z throughout', value: 'ZZZZZZZZZZZ6' },
        { name: 'A and Z followed by ascending digits', value: 'AZ0123456789' },
        { name: 'Z and A followed by descending digits', value: 'ZA9876543214' },
    ])('checks $name using synthetic checksum data', ({ value }) => {
        for (let digit = 0; digit <= 9; digit++) {
            const candidate = value.slice(0, -1) + String(digit);
            expect(isValidIsin(candidate), candidate).toBe(String(digit) === value.slice(-1));
        }
    });

    it.each([
        { name: 'an empty string', value: '' },
        { name: 'only a prefix', value: 'US' },
        { name: '11 characters without the check digit', value: 'US037833100' },
        { name: '13 characters', value: 'US03783310050' },
        { name: '12 numeric characters without a letter prefix', value: '000000000000' },
        { name: 'a numeric first prefix character', value: '1S0378331005' },
        { name: 'a numeric second prefix character', value: 'U10378331005' },
        { name: '12 letters without a numeric check digit', value: 'ABCDEFGHIJKL' },
        { name: 'an alphabetic check character', value: 'US037833100A' },
        { name: 'an incorrect checksum', value: 'US0378331003' },
        { name: 'a changed first national-identifier digit', value: 'US1378331005' },
        { name: 'a changed last national-identifier digit', value: 'US0378331015' },
        { name: 'a lowercase prefix', value: 'us0378331005' },
        { name: 'a mixed-case prefix', value: 'Us0378331005' },
        { name: 'a lowercase national-identifier letter', value: 'GB00bYXJL758' },
        { name: 'an entirely lowercase identifier', value: 'gb00byxjl758' },
        { name: 'a space between prefix and national identifier', value: 'US 0378331005' },
        { name: 'an embedded ASCII space', value: 'US03783310 5' },
        { name: 'an embedded tab', value: 'US03783310\t5' },
        { name: 'an embedded newline', value: 'US03783310\n5' },
        { name: 'an embedded carriage return', value: 'US03783310\r5' },
        { name: 'a newline instead of the check digit', value: 'US037833100\n' },
        { name: 'a nonbreaking space', value: 'US03783310\u00a05' },
        { name: 'a zero-width space', value: 'US03783310\u200b5' },
        { name: 'a Unicode line separator', value: 'US03783310\u20285' },
        { name: 'a hyphen separator', value: 'US-0378331005' },
        { name: 'an embedded hyphen', value: 'US03783310-5' },
        { name: 'an embedded Unicode dash', value: 'US03783310\u20135' },
        { name: 'an embedded decimal point', value: 'US0378331.05' },
        { name: 'an embedded plus sign', value: 'US+378331005' },
        { name: 'a null character', value: 'US03783310\u00005' },
        { name: 'full-width prefix letters', value: 'ＵＳ0378331005' },
        { name: 'a Cyrillic prefix lookalike', value: 'UЅ0378331005' },
        { name: 'a full-width national-identifier digit', value: 'US０378331005' },
        { name: 'an Arabic-Indic national-identifier digit', value: 'US٠378331005' },
        { name: 'a full-width check digit', value: 'US037833100５' },
        { name: 'a Unicode letter in the national identifier', value: 'GB00BŸXJL758' },
        { name: 'a non-ASCII letter that uppercases to ASCII', value: 'Uſ0378331005' },
        { name: 'an ISIN label before the identifier', value: 'ISIN:US0378331005' },
    ])('rejects $name without normalization', ({ value }) => {
        expect(isValidIsin(value)).toBe(false);
    });

    it.each([
        { name: 'a number', value: 378331005 },
        { name: 'a bigint', value: 378331005n },
        { name: 'a boolean', value: false },
        { name: 'a plain object', value: {} },
        { name: 'an empty array', value: [] },
    ])('returns false when $name fails the runtime length check', ({ value }) => {
        expect(Reflect.apply(isValidIsin, undefined, [value])).toBe(false);
    });

    it('accepts a string and returns a plain boolean', () => {
        expectTypeOf(isValidIsin).toEqualTypeOf<(isin: string) => boolean>();
    });

    it('exposes the same validator through the package entry point', () => {
        expect(publicIsValidIsin).toBe(isValidIsin);
        expectTypeOf(publicIsValidIsin).toEqualTypeOf<(isin: string) => boolean>();
        expect(publicIsValidIsin('US0378331005')).toBe(true);
        expect(publicIsValidIsin('US0378331006')).toBe(false);
    });
});

describe('isValidIsin input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from isin',
        (whitespace) => {
            const value = 'US0378331005';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidIsin(candidate)).toBe(true);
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
        ['US0378331005'],
        new String('US0378331005'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string isin (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidIsin, undefined, [value])).toBe(false);
    });
});
