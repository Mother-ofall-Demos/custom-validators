import { describe, expect, expectTypeOf, it } from 'vitest';
import { isValidGtin as publicIsValidGtin } from '../../../index.ts';
import { isValidGtin } from './is-valid-gtin.validator.ts';

type RuntimeGtinCase = { name: string; value: unknown };
type ThrowingGtinCase = { name: string; createInput: (error: Error) => unknown };

const GTIN_LENGTHS = [8, 12, 13, 14] as const;
const REPRESENTATIVE_GTINS = [
    '96385074',
    '036000291452',
    '4006381333931',
    '10012345678902',
] as const;

// Mathematical fixtures only; these do not assert allocation, registration or product existence.
const VALID_GTINS = [
    ...REPRESENTATIVE_GTINS,
    '00000000',
    '000000000000',
    '0000000000000',
    '00000000000000',
    '00000017',
    '000000000017',
    '0000000000017',
    '00000000000017',
] as const;

// Independent oracle: sum all digits once and add two extra copies at even positions from the right.
function exactChecksumRemainder(gtin: string): bigint {
    const digits = [...gtin].map((digit) => BigInt(digit));
    const digitSum = digits.reduce((sum, digit) => sum + digit, 0n);
    const extraWeightSum = digits
        .filter((_, index) => (gtin.length - index) % 2 === 0)
        .reduce((sum, digit) => sum + digit, 0n);
    return (digitSum + 2n * extraWeightSum) % 10n;
}

describe('isValidGtin', () => {
    it.each(VALID_GTINS)('accepts checksum fixture %s', (gtin) => {
        expect(exactChecksumRemainder(gtin)).toBe(0n);
        expect(isValidGtin(gtin)).toBe(true);
    });

    it.each(VALID_GTINS)('accepts only the correct final check digit for %s', (gtin) => {
        for (const checkDigit of '0123456789') {
            const candidate = gtin.slice(0, -1) + checkDigit;
            expect(isValidGtin(candidate), candidate).toBe(checkDigit === gtin.slice(-1));
        }
    });

    it.each(
        GTIN_LENGTHS.flatMap((length) =>
            Array.from({ length: length - 1 }, (_, position) => ({ length, position }))
        )
    )(
        'matches exact arithmetic for GTIN-$length payload position $position',
        ({ length, position }) => {
            for (const digit of '0123456789') {
                const payload = [...'1234567890123'.slice(0, length - 1)];
                payload[position] = digit;
                for (const checkDigit of '0123456789') {
                    const candidate = payload.join('') + checkDigit;
                    expect(isValidGtin(candidate), candidate).toBe(
                        exactChecksumRemainder(candidate) === 0n
                    );
                }
            }
        }
    );

    it.each(REPRESENTATIVE_GTINS)(
        'preserves leading zeros when padding %s to supported lengths',
        (gtin) => {
            for (const length of GTIN_LENGTHS) {
                if (length >= gtin.length) {
                    const candidate = gtin.padStart(length, '0');
                    expect(exactChecksumRemainder(candidate)).toBe(0n);
                    expect(isValidGtin(candidate), candidate).toBe(true);
                }
            }
        }
    );

    it.each(GTIN_LENGTHS)('accepts %i zeros without checking GS1 allocation', (length) => {
        expect(isValidGtin('0'.repeat(length))).toBe(true);
    });

    it.each(['12345678', '123456789014', '1234567890120', '10012345678904'])(
        'rejects %s calculated with reversed positional weights',
        (gtin) => {
            expect(exactChecksumRemainder(gtin)).not.toBe(0n);
            expect(isValidGtin(gtin)).toBe(false);
        }
    );

    it('sums weighted products without reducing their decimal digits', () => {
        // The GTIN-12 payload products total 58; reducing their decimal digits would give 40.
        expect(isValidGtin('036000291452')).toBe(true);
        expect(isValidGtin('036000291450')).toBe(false);
    });

    it.each([0, 1, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 1000])(
        'checks the remaining digit count after removing formatting for length %i',
        (length) => {
            const digits = '0'.repeat(length);
            const expected = [8, 12, 13, 14].includes(length);
            expect(isValidGtin(digits)).toBe(expected);
            expect(isValidGtin('GTIN: ' + [...digits].join('-') + ' end')).toBe(expected);
        }
    );

    it.each([
        'GTIN: 9638-5074',
        '9638\n5074',
        'abc96385074xyz',
        '９96385074',
        ' 036000291452 ',
        '--96385074--',
        '0-3-6-0-0-0-2-9-1-4-5-2',
        'GTIN: 4006 3813 3393 1',
        'GTIN: 10012345678902',
    ])('accepts %j after removing all non-ASCII-digit characters', (gtin) => {
        expect(isValidGtin(gtin)).toBe(true);
    });

    it.each([
        { name: 'a space', character: ' ' },
        { name: 'a tab', character: '\t' },
        { name: 'a newline', character: '\n' },
        { name: 'a carriage return', character: '\r' },
        { name: 'CRLF', character: '\r\n' },
        { name: 'a vertical tab', character: '\v' },
        { name: 'a form feed', character: '\f' },
        { name: 'a nonbreaking space', character: '\u00a0' },
        { name: 'a zero-width space', character: '\u200b' },
        { name: 'a byte-order mark', character: '\ufeff' },
        { name: 'a null character', character: '\0' },
        { name: 'a Unicode line separator', character: '\u2028' },
        { name: 'a Unicode paragraph separator', character: '\u2029' },
        { name: 'a hyphen', character: '-' },
        { name: 'a Unicode dash', character: '–' },
        { name: 'a plus sign', character: '+' },
        { name: 'a decimal point', character: '.' },
        { name: 'a slash', character: '/' },
        { name: 'ASCII letters', character: 'abcXYZ' },
        { name: 'Unicode letters', character: 'αБé' },
        { name: 'a fullwidth digit', character: '９' },
        { name: 'an Arabic-Indic digit', character: '٩' },
        { name: 'a mathematical digit', character: '𝟡' },
        { name: 'a lone surrogate', character: '\ud800' },
        { name: 'an emoji', character: '😀' },
    ])('discards $name before, after or inside each supported GTIN', ({ character }) => {
        for (const gtin of REPRESENTATIVE_GTINS) {
            for (let position = 0; position <= gtin.length; position++) {
                const candidate = gtin.slice(0, position) + character + gtin.slice(position);
                expect(isValidGtin(candidate), JSON.stringify(candidate)).toBe(true);
            }
        }
        expect(isValidGtin(character + '96385075' + character)).toBe(false);
        expect(isValidGtin(character.repeat(8))).toBe(false);
    });

    it.each(['９', '٩', '𝟡', '⁹'])(
        'discards Unicode digit %s without replacing missing ASCII digits',
        (digit) => {
            const gtin = '96385074';
            for (let position = 0; position < gtin.length; position++) {
                const candidate = gtin.slice(0, position) + digit + gtin.slice(position + 1);
                expect(isValidGtin(candidate), candidate).toBe(false);
            }
        }
    );

    it.each(['', 'letters-only', '---', '   ', '９６３８５０７４', '٩٦٣٨٥٠٧٤', '😀'])(
        'rejects %j when no ASCII digits remain',
        (gtin) => {
            expect(isValidGtin(gtin)).toBe(false);
        }
    );

    it.each([
        'GTIN-8: 96385074',
        'GTIN-12: 036000291452',
        'GTIN-13: 4006381333931',
        'GTIN-14: 10012345678902',
    ])('retains the ASCII digits in the label of %s', (gtin) => {
        expect(isValidGtin(gtin)).toBe(false);
    });

    it.each<RuntimeGtinCase>([
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'a number', value: 96385074 },
        { name: 'NaN', value: NaN },
        { name: 'a bigint', value: 96385074n },
        { name: 'a boolean', value: true },
        { name: 'a Symbol', value: Symbol('gtin') },
        { name: 'an empty array', value: [] },
        { name: 'a single-element array', value: ['96385074'] },
        { name: 'a plain object', value: {} },
        { name: 'a string-like object without replace', value: { toString: () => '96385074' } },
        { name: 'a non-callable replace method', value: { replace: '' } },
    ])('throws TypeError for $name without a callable replace operation', ({ value }) => {
        expect(() => Reflect.apply(isValidGtin, undefined, [value])).toThrow(TypeError);
    });

    it.each<RuntimeGtinCase>([
        { name: 'a boxed string', value: new String('GTIN: 9638-5074') },
        { name: 'a custom replacement returning GTIN-8', value: { replace: () => '96385074' } },
        {
            name: 'a custom replacement returning GTIN-14',
            value: { replace: () => '10012345678902' },
        },
    ])('can accept $name when replacement produces a valid GTIN string', ({ value }) => {
        expect(Reflect.apply(isValidGtin, undefined, [value])).toBe(true);
    });

    it.each<RuntimeGtinCase>([
        { name: 'an empty replacement', value: { replace: () => '' } },
        {
            name: 'a number replacement without a supported length',
            value: { replace: () => 96385074 },
        },
        { name: 'a string-valued replacement length', value: { replace: () => ({ length: '8' }) } },
        { name: 'an invalid replacement checksum', value: { replace: () => '96385075' } },
        { name: 'nonnumeric replacement values', value: { replace: () => 'abcdefgh' } },
    ])('returns false for $name under the existing runtime behavior', ({ value }) => {
        expect(Reflect.apply(isValidGtin, undefined, [value])).toBe(false);
    });

    it('returns false when a custom replacement reports a supported length but produces no digits', () => {
        const value = { replace: () => ({ length: 8, split: () => [] }) };
        expect(Reflect.apply(isValidGtin, undefined, [value])).toBe(false);
    });

    it.each<RuntimeGtinCase>([
        { name: 'a null replacement', value: { replace: () => null } },
        { name: 'a replacement without split', value: { replace: () => ({ length: 8 }) } },
        {
            name: 'a null split result',
            value: { replace: () => ({ length: 8, split: () => null }) },
        },
        {
            name: 'a split result without map',
            value: { replace: () => ({ length: 8, split: () => ({}) }) },
        },
        {
            name: 'a Symbol digit value',
            value: { replace: () => ({ length: 8, split: () => [Symbol('digit')] }) },
        },
        {
            name: 'an unconvertible digit value',
            value: { replace: () => ({ length: 8, split: () => [Object.create(null)] }) },
        },
    ])('throws TypeError for $name when intermediate operations fail', ({ value }) => {
        expect(() => Reflect.apply(isValidGtin, undefined, [value])).toThrow(TypeError);
    });

    it.each<ThrowingGtinCase>([
        {
            name: 'replace property access',
            createInput: (error) => ({
                get replace() {
                    throw error;
                },
            }),
        },
        {
            name: 'a replace call',
            createInput: (error) => ({
                replace: () => {
                    throw error;
                },
            }),
        },
        {
            name: 'replacement length access',
            createInput: (error) => ({
                replace: () => ({
                    get length() {
                        throw error;
                    },
                }),
            }),
        },
        {
            name: 'a split call',
            createInput: (error) => ({
                replace: () => ({
                    length: 8,
                    split: () => {
                        throw error;
                    },
                }),
            }),
        },
        {
            name: 'numeric digit conversion',
            createInput: (error) => ({
                replace: () => ({
                    length: 8,
                    split: () => [
                        {
                            [Symbol.toPrimitive]: () => {
                                throw error;
                            },
                        },
                    ],
                }),
            }),
        },
    ])('propagates the original error from $name', ({ createInput }) => {
        const inputError = new Error('Cannot process GTIN');
        let receivedError: unknown;
        try {
            Reflect.apply(isValidGtin, undefined, [createInput(inputError)]);
        } catch (error) {
            receivedError = error;
        }
        expect(receivedError).toBe(inputError);
    });

    it('leaves a frozen boxed string unchanged when removing formatting', () => {
        const value = Object.freeze(new String('GTIN: 9638-5074'));
        expect(Reflect.apply(isValidGtin, undefined, [value])).toBe(true);
        expect(value.valueOf()).toBe('GTIN: 9638-5074');
    });

    it('removes all non-digit characters consistently across repeated calls', () => {
        for (let call = 0; call < 3; call++) {
            expect(isValidGtin('abc9638-5074xyz')).toBe(true);
            expect(isValidGtin('GTIN: 036000291452')).toBe(true);
            expect(isValidGtin('96385075')).toBe(false);
            expect(isValidGtin('letters-only')).toBe(false);
        }
    });

    it('exports a plain boolean validator from the package entry point', () => {
        expect(publicIsValidGtin).toBe(isValidGtin);
        expect(publicIsValidGtin('96385074')).toBe(true);
        expect(publicIsValidGtin('96385075')).toBe(false);
        expectTypeOf(publicIsValidGtin).toEqualTypeOf<(gtin: string) => boolean>();
        expectTypeOf(isValidGtin('96385074')).toEqualTypeOf<boolean>();
    });
});
