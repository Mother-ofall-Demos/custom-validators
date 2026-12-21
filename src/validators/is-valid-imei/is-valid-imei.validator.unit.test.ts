import { describe, expect, expectTypeOf, it } from 'vitest';
import { isValidImei } from './is-valid-imei.validator.ts';

// Checksum fixtures only; these do not establish allocation or device existence.
const VALID_IMEIS = [
    '490154203237518',
    '356938035643809',
    '000000000000000',
    '000000000000018',
    '012345678901237',
    '111111111111119',
    '999999999999994',
    '123456789012347',
    '909090909090907',
] as const;

describe('isValidImei', () => {
    it.each(VALID_IMEIS)('accepts the independently checked checksum fixture %s', (imei) => {
        // For a 15-digit identifier, positions 2, 4, ..., 14 are doubled.
        // Subtracting nine for products above nine verifies fixtures without
        // calling the shared checksum utility or using its digit reduction.
        const sum = [...imei].reduce((total, character, index) => {
            const weighted = Number(character) * (index % 2 === 1 ? 2 : 1);
            return total + (weighted > 9 ? weighted - 9 : weighted);
        }, 0);

        expect(sum % 10).toBe(0);
        expect(isValidImei(imei)).toBe(true);
    });

    it.each(VALID_IMEIS)('rejects every incorrect final check digit for %s', (imei) => {
        for (let digit = 0; digit <= 9; digit++) {
            const candidate = imei.slice(0, -1) + String(digit);
            expect(isValidImei(candidate), candidate).toBe(String(digit) === imei.slice(-1));
        }
    });

    it.each(['490154203237518', '000000000000000'])(
        'rejects every single-digit substitution in %s',
        (imei) => {
            for (let index = 0; index < imei.length; index++) {
                for (let digit = 0; digit <= 9; digit++) {
                    const replacement = String(digit);
                    if (replacement === imei.charAt(index)) {
                        continue;
                    }
                    const candidate = imei.slice(0, index) + replacement + imei.slice(index + 1);
                    expect(isValidImei(candidate), candidate).toBe(false);
                }
            }
        }
    );

    it.each([0, 1, 13, 14, 16, 17, 1000])(
        'rejects %i digits even when the all-zero checksum would pass',
        (length) => {
            expect(isValidImei('0'.repeat(length))).toBe(false);
        }
    );

    it('preserves leading zeros and leaves the supplied string unchanged', () => {
        const imei = '012345678901237';
        expect(isValidImei(imei)).toBe(true);
        expect(isValidImei(imei.slice(1))).toBe(false);
        expect(imei).toBe('012345678901237');
    });

    it.each([
        { name: 'an inserted space', value: '49015420 3237518' },
        { name: 'a space replacing a payload digit', value: '49 154203237518' },
        { name: 'an inserted hyphen', value: '49015420-3237518' },
        { name: 'a hyphen replacing a payload digit', value: '49-154203237518' },
        { name: 'an embedded tab', value: '49\t154203237518' },
        { name: 'an embedded newline', value: '49\n154203237518' },
        { name: 'an embedded nonbreaking space', value: '49\u00a0154203237518' },
        { name: 'a zero-width space', value: '49\u200b154203237518' },
        { name: 'a null character', value: '49\u0000154203237518' },
        { name: 'a Unicode dash', value: '49\u2013154203237518' },
        { name: 'an uppercase ASCII letter', value: '49O154203237518' },
        { name: 'a lowercase ASCII letter', value: '49o154203237518' },
        { name: 'an alphabetic check character', value: '49015420323751A' },
        { name: 'a full-width payload digit', value: '49０154203237518' },
        { name: 'an Arabic-Indic payload digit', value: '49٠154203237518' },
        { name: 'an extended Arabic-Indic payload digit', value: '49۰154203237518' },
        { name: 'a full-width check digit', value: '49015420323751８' },
        { name: 'an Arabic-Indic check digit', value: '49015420323751٨' },
        { name: 'a decimal point', value: '49.154203237518' },
        { name: 'a plus sign', value: '+90154203237518' },
        { name: 'exponent notation', value: '4901542032375e8' },
        { name: 'a formatted IMEI label', value: 'IMEI:490154203237518' },
    ])('rejects $name without normalization', ({ value }) => {
        expect(isValidImei(value)).toBe(false);
    });

    it.each([
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'a boolean', value: true },
        { name: 'a short number', value: 42 },
        { name: 'a short bigint', value: 42n },
        { name: 'NaN', value: NaN },
        { name: 'Infinity', value: Infinity },
        { name: 'a plain object', value: {} },
        { name: 'an empty array', value: [] },
    ])('returns false when $name fails the format check at runtime', ({ value }) => {
        expect(Reflect.apply(isValidImei, undefined, [value])).toBe(false);
    });

    it('accepts a string and returns a plain boolean', () => {
        expectTypeOf(isValidImei).toEqualTypeOf<(imei: string) => boolean>();
    });
});

describe('isValidImei input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from imei',
        (whitespace) => {
            const value = '490154203237518';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidImei(candidate)).toBe(true);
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
        ['490154203237518'],
        new String('490154203237518'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string imei (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidImei, undefined, [value])).toBe(false);
    });
});
