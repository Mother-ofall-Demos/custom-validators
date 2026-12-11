import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import {
    isUnicodeNormalized as publicIsUnicodeNormalized,
    type UnicodeNormalizationForm,
} from '../../../index.ts';
import { isUnicodeNormalized } from './is-unicode-normalized.validator.ts';

describe('isUnicodeNormalized', () => {
    it.each<{
        name: string;
        value: string;
        expected: [boolean, boolean, boolean, boolean];
    }>([
        { name: 'empty text', value: '', expected: [true, true, true, true] },
        {
            name: 'ASCII with whitespace',
            value: ' Hello\tworld!\n',
            expected: [true, true, true, true],
        },
        { name: 'composed accent', value: '\u00e9', expected: [true, false, true, false] },
        { name: 'decomposed accent', value: 'e\u0301', expected: [false, true, false, true] },
        { name: 'ligature', value: '\ufb00', expected: [true, true, false, false] },
        { name: 'fullwidth letter', value: '\uff21', expected: [true, true, false, false] },
        { name: 'compatibility accent', value: '\u00a8', expected: [true, true, false, false] },
        { name: 'composed Hangul', value: '\uac00', expected: [true, false, true, false] },
        { name: 'decomposed Hangul', value: '\u1100\u1161', expected: [false, true, false, true] },
        {
            name: 'unordered combining marks',
            value: 'x\u0315\u0300',
            expected: [false, false, false, false],
        },
        {
            name: 'ordered combining marks',
            value: 'x\u0300\u0315',
            expected: [true, true, true, true],
        },
        { name: 'emoji', value: '\u{1f600}', expected: [true, true, true, true] },
        {
            name: 'astral compatibility letter',
            value: '\u{1d400}',
            expected: [true, true, false, false],
        },
        { name: 'lone surrogates', value: '\ud800x\udc00', expected: [true, true, true, true] },
    ])('checks all four forms for $name', ({ value, expected }) => {
        const forms: UnicodeNormalizationForm[] = ['NFC', 'NFD', 'NFKC', 'NFKD'];
        forms.forEach((form, index) => {
            expect(isUnicodeNormalized(value, form), form).toBe(expected[index]);
        });
    });

    it('defaults to NFC for omitted and undefined forms', () => {
        expect(isUnicodeNormalized('\u00e9')).toBe(true);
        expect(isUnicodeNormalized('e\u0301')).toBe(false);
        expect(isUnicodeNormalized('\u00e9', undefined)).toBe(true);
        expect(isUnicodeNormalized('e\u0301', undefined)).toBe(false);
    });

    it.each([null, undefined, 0, true, 1n, Symbol('text'), {}, [], new String('text')])(
        'rejects non-string input %s without coercion',
        (value) => {
            expect(Reflect.apply(isUnicodeNormalized, undefined, [value])).toBe(false);
        }
    );

    it.each(['nfc', '', 'NFC ', 'toString', 'NFK', null, 0, true, {}, ['NFC'], Symbol('NFC')])(
        'rejects unsupported runtime form %s even for empty strings',
        (form) => {
            expect(Reflect.apply(isUnicodeNormalized, undefined, ['text', form])).toBe(false);
            expect(Reflect.apply(isUnicodeNormalized, undefined, ['', form])).toBe(false);
        }
    );

    it('does not invoke conversion hooks', () => {
        const conversion = vi.fn(() => {
            throw new Error('Unexpected coercion');
        });
        const value = { [Symbol.toPrimitive]: conversion };
        expect(Reflect.apply(isUnicodeNormalized, undefined, [value])).toBe(false);
        expect(Reflect.apply(isUnicodeNormalized, undefined, ['text', value])).toBe(false);
        expect(conversion).not.toHaveBeenCalled();
    });

    it('exports the validator and form type from the package entry point', () => {
        expect(publicIsUnicodeNormalized).toBe(isUnicodeNormalized);
        expectTypeOf(publicIsUnicodeNormalized).toEqualTypeOf<
            (value: string, form?: UnicodeNormalizationForm) => boolean
        >();
        expectTypeOf<UnicodeNormalizationForm>().toEqualTypeOf<'NFC' | 'NFD' | 'NFKC' | 'NFKD'>();
    });
});
