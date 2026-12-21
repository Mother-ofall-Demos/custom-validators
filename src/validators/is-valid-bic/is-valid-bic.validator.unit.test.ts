import { describe, expect, expectTypeOf, it } from 'vitest';
import { isValidBic as publicIsValidBic } from '../../../index.ts';
import { isValidBic } from './is-valid-bic.validator.ts';

describe('isValidBic', () => {
    it.each([
        { name: 'an 8-character code with letters in the location', value: 'ABCDDEFF' },
        { name: 'an 8-character code with digits in the location', value: 'ABCDDE12' },
        { name: 'an alphanumeric location code', value: 'ABCDDEA1' },
        { name: 'an 11-character code with a branch', value: 'ABCDDE12XYZ' },
        { name: 'an alphanumeric branch code', value: 'ABCDDE12A01' },
        { name: 'a numeric bank code', value: '1234DE12' },
        { name: 'an alphanumeric bank code', value: 'A1B2DE12' },
        { name: 'leading zeros in location and branch codes', value: 'ABCDDE00001' },
        { name: 'all-zero bank, location, and branch codes', value: '0000DE00000' },
        { name: 'a supported British country code', value: 'ABCDGB12' },
        { name: 'a supported Kosovo country code', value: 'ABCDXK12' },
    ])('accepts $name', ({ value }) => {
        expect(isValidBic(value)).toBe(true);
    });

    it.each([
        { name: 'an empty string', value: '' },
        { name: 'only spaces', value: '        ' },
        { name: 'only a bank code', value: 'ABCD' },
        { name: '7 characters', value: 'ABCDDE1' },
        { name: '9 characters', value: 'ABCDDE12X' },
        { name: '10 characters', value: 'ABCDDE12XY' },
        { name: '12 characters', value: 'ABCDDE12XYZ0' },
        { name: 'an entirely lowercase code', value: 'abcdde12' },
        { name: 'a lowercase bank-code letter', value: 'aBCDDE12' },
        { name: 'a lowercase country code', value: 'ABCDde12' },
        { name: 'a mixed-case country code', value: 'ABCDDe12' },
        { name: 'a lowercase location-code letter', value: 'ABCDDEfF' },
        { name: 'a lowercase branch-code letter', value: 'ABCDDE12XyZ' },
        { name: 'punctuation in the bank code', value: 'ABC-DE12' },
        { name: 'punctuation in the location code', value: 'ABCDDE1-' },
        { name: 'punctuation in the branch code', value: 'ABCDDE12XY-' },
        { name: 'an unknown country code', value: 'ABCDZZ12' },
        { name: 'a country absent from the IBAN mapping', value: 'ABCDUS12' },
        { name: 'a numeric country code', value: 'ABCD0012' },
        { name: 'a separator between components', value: 'ABCD-DE12' },
        { name: 'a space in the bank code', value: 'ABC DE12' },
        { name: 'a space in the country code', value: 'ABCDD 12' },
        { name: 'a space in the location code', value: 'ABCDDE1 ' },
        { name: 'a space in the branch code', value: 'ABCDDE12XY ' },
        { name: 'a tab in the location code', value: 'ABCDDE1\t' },
        { name: 'a trailing newline in the bank code', value: 'ABC\nDE12' },
        { name: 'a newline in the country code', value: 'ABCDD\n12' },
        { name: 'a trailing newline in the location code', value: 'ABCDDE1\n' },
        { name: 'a trailing newline in the branch code', value: 'ABCDDE12XY\n' },
        { name: 'a nonbreaking space', value: 'ABCDDE1\u00a0' },
        { name: 'a Unicode dash', value: 'ABCDDE1\u2013' },
        { name: 'a full-width bank-code letter', value: '\uff21BCDDE12' },
        { name: 'a non-ASCII country-code letter', value: 'ABCD\u0394E12' },
        { name: 'an Arabic-Indic location-code digit', value: 'ABCDDE1\u0662' },
        { name: 'a full-width branch-code digit', value: 'ABCDDE12XY\uff10' },
        { name: 'a non-ASCII letter that uppercases to ASCII', value: '\u017fBCDDE12' },
    ])('rejects $name without normalization', ({ value }) => {
        expect(isValidBic(value)).toBe(false);
    });

    it('accepts a string and returns a plain boolean', () => {
        expectTypeOf(isValidBic).toEqualTypeOf<(bic: string) => boolean>();
    });

    it('exposes the same validator through the package entry point', () => {
        expect(publicIsValidBic).toBe(isValidBic);
        expectTypeOf(publicIsValidBic).toEqualTypeOf<(bic: string) => boolean>();
        expect(publicIsValidBic('ABCDDE12')).toBe(true);
        expect(publicIsValidBic('ABCDUS12')).toBe(false);
    });
});

describe('isValidBic input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from bic',
        (whitespace) => {
            const value = 'ABCDDE12';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidBic(candidate)).toBe(true);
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
        ['ABCDDE12'],
        new String('ABCDDE12'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string bic (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidBic, undefined, [value])).toBe(false);
    });
});
