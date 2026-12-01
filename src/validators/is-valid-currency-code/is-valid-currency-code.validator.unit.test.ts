import { describe, expect, expectTypeOf, it } from 'vitest';
import {
    CURRENCY_CODES as publicCurrencyCodes,
    type CurrencyCode as PublicCurrencyCode,
    isValidCurrencyCode as publicIsValidCurrencyCode,
} from '../../../index.ts';
import { CURRENCY_CODES } from '../../enums/currency-codes.enum.ts';
import type { CurrencyCode } from '../../types/currency-codes.type.ts';
import { isValidCurrencyCode } from './is-valid-currency-code.validator.ts';

describe('isValidCurrencyCode', () => {
    it.each(['USD', 'EUR', 'GBP', 'JPY', 'CHF', 'AUD', 'AED', 'ZWG'])(
        'accepts the bundled code %s',
        (code) => {
            expect(isValidCurrencyCode(code)).toBe(true);
        }
    );

    it.each(['XAU', 'XAG', 'XTS', 'XXX', 'CLF', 'USN'])(
        'accepts the bundled special-purpose code %s',
        (code) => {
            expect(isValidCurrencyCode(code)).toBe(true);
        }
    );

    it.each(CURRENCY_CODES)('accepts every ASCII case combination of bundled %s', (code) => {
        for (let caseMask = 0; caseMask < 8; caseMask++) {
            const candidate = Array.from(code, (character, index) =>
                (caseMask & (1 << index)) === 0 ? character : character.toLowerCase()
            ).join('');

            expect(isValidCurrencyCode(candidate), candidate).toBe(true);
        }
    });

    it.each([
        { name: 'lowercase letters', value: 'usd' },
        { name: 'mixed-case letters', value: 'UsD' },
        { name: 'a long s that uppercases to ASCII S', value: 'u\u017fd' },
        { name: 'a dotless i that uppercases to ASCII I', value: '\u0131nr' },
        { name: 'a ligature that expands to ASCII ST', value: '\ufb06n' },
    ])('accepts $name without changing the original input', ({ value }) => {
        const original = value;

        expect(isValidCurrencyCode(value)).toBe(true);
        expect(value).toBe(original);
    });

    it.each([
        { name: 'an empty string', value: '' },
        { name: 'only whitespace', value: '   ' },
        { name: 'one letter', value: 'U' },
        { name: 'two letters', value: 'US' },
        { name: 'four letters', value: 'USDD' },
        { name: 'an unlisted uppercase code', value: 'ZZZ' },
        { name: 'an unlisted lowercase code', value: 'zzz' },
        { name: 'an unlisted mixed-case code', value: 'ZzZ' },
        { name: 'an unlisted three-letter code', value: 'AAA' },
        { name: 'a numeric code', value: '840' },
        { name: 'a leading zero', value: '0USD' },
        { name: 'a digit instead of a letter', value: 'US0' },
        { name: 'a leading space', value: ' USD' },
        { name: 'a trailing space', value: 'USD ' },
        { name: 'surrounding spaces', value: ' USD ' },
        { name: 'an internal space', value: 'U SD' },
        { name: 'a trailing tab', value: 'USD\t' },
        { name: 'a leading newline', value: '\nUSD' },
        { name: 'a trailing newline', value: 'USD\n' },
        { name: 'a trailing carriage return', value: 'USD\r' },
        { name: 'a leading nonbreaking space', value: '\u00a0USD' },
        { name: 'a leading byte-order mark', value: '\ufeffUSD' },
        { name: 'a zero-width space', value: 'US\u200bD' },
        { name: 'a null character', value: 'USD\u0000' },
        { name: 'a hyphen separator', value: 'U-SD' },
        { name: 'an underscore separator', value: 'U_SD' },
        { name: 'a Unicode dash', value: 'U\u2013SD' },
        { name: 'a currency symbol', value: '$' },
        { name: 'an appended currency symbol', value: 'USD$' },
        { name: 'full-width uppercase letters', value: '\uff35\uff33\uff24' },
        { name: 'full-width lowercase letters', value: '\uff55\uff53\uff44' },
        { name: 'an accented letter', value: '\u00dasD' },
        { name: 'a combining accent', value: 'U\u0301SD' },
        { name: 'a Cyrillic lookalike', value: 'U\u0405D' },
        { name: 'a Greek lookalike', value: '\u0395UR' },
        { name: 'an emoji', value: '\ud83d\udcb5' },
        { name: 'a lone surrogate', value: 'US\ud800' },
        { name: 'an inherited toString property name', value: 'toString' },
        { name: 'an inherited constructor property name', value: 'constructor' },
        { name: 'an inherited prototype property name', value: '__proto__' },
        { name: 'two complete codes', value: 'USDEUR' },
        { name: 'a long string of repeated codes', value: 'USD'.repeat(1000) },
    ])('rejects $name without removing or replacing characters', ({ value }) => {
        expect(isValidCurrencyCode(value)).toBe(false);
    });

    it.each<{ name: string; value: unknown }>([
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'a number', value: 840 },
        { name: 'NaN', value: NaN },
        { name: 'a bigint', value: 840n },
        { name: 'a boolean', value: false },
        { name: 'a symbol', value: Symbol('USD') },
        { name: 'a plain object', value: {} },
        { name: 'an array containing a code', value: ['USD'] },
        { name: 'an object with only a toString method', value: { toString: () => 'USD' } },
        { name: 'a non-callable toUpperCase property', value: { toUpperCase: 'USD' } },
    ])('throws TypeError for $name supplied at runtime', ({ value }) => {
        expect(() => Reflect.apply(isValidCurrencyCode, undefined, [value])).toThrow(TypeError);
    });

    it('declares a string parameter and a CurrencyCode type predicate', () => {
        expectTypeOf(isValidCurrencyCode).toEqualTypeOf<(code: string) => code is CurrencyCode>();
    });

    it('exposes the same validator, currency codes, and type through the package entry point', () => {
        expect(publicIsValidCurrencyCode).toBe(isValidCurrencyCode);
        expect(publicCurrencyCodes).toBe(CURRENCY_CODES);
        expectTypeOf(publicIsValidCurrencyCode).toEqualTypeOf<typeof isValidCurrencyCode>();
        expectTypeOf<PublicCurrencyCode>().toEqualTypeOf<CurrencyCode>();
        expect(publicIsValidCurrencyCode('usd')).toBe(true);
        expect(publicIsValidCurrencyCode('ZZZ')).toBe(false);
    });
});
