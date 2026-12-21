import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import { isValidLuhn as publicIsValidLuhn } from '../../../index.ts';
import * as luhnUtility from '../../utilities/luhn/luhn.utility.ts';
import { isValidLuhn } from './is-valid-luhn.validator.ts';

type RuntimeLuhnCase = { name: string; value: unknown };

const VALID_INPUTS = [
    '0',
    '00',
    '0000',
    '18',
    '26',
    '59',
    '91',
    '79927398713',
    '00079927398713',
    '4111111111111111',
    '5555555555554444',
    '378282246310005',
    '6011111111111117',
    '490154203237518',
    '039337423',
] as const;

describe('isValidLuhn', () => {
    it.each(VALID_INPUTS)('accepts checksum-valid decimal input %s', (input) => {
        expect(isValidLuhn(input)).toBe(true);
    });

    it.each(VALID_INPUTS)('accepts exactly the correct final check digit for %s', (input) => {
        for (const checkDigit of '0123456789') {
            const candidate = input.slice(0, -1) + checkDigit;
            expect(isValidLuhn(candidate), candidate).toBe(checkDigit === input.slice(-1));
        }
    });

    it.each([1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 15, 16, 17, 18, 19, 20, 127, 128, 255, 256])(
        'checks every possible final digit against independent arithmetic at length %i',
        (length) => {
            const payload = Array.from({ length: length - 1 }, (_, index) =>
                String((index * 7 + 3) % 10)
            ).join('');
            let matchingCheckDigits = 0;
            for (const checkDigit of '0123456789') {
                const candidate = payload + checkDigit;
                // A fixed contribution table avoids the utility's product reduction.
                // Evaluate from the left with exact BigInt totals instead of rightward indexing.
                const total = [...candidate].reduce((sum, digit, index) => {
                    const contribution =
                        index % 2 === candidate.length % 2
                            ? '0246813579'.charAt(Number(digit))
                            : digit;
                    return sum + BigInt(contribution);
                }, 0n);
                const expected = total % 10n === 0n;
                expect(isValidLuhn(candidate), candidate).toBe(expected);
                if (expected) {
                    matchingCheckDigits++;
                }
            }
            expect(matchingCheckDigits).toBe(1);
        }
    );

    it.each([
        '1',
        '9',
        '10',
        '17',
        '79927398714',
        '4111111111111112',
        '490154203237519',
        '039337424',
    ])('rejects checksum-invalid decimal input %s', (input) => {
        expect(isValidLuhn(input)).toBe(false);
    });

    it.each([
        { name: 'an empty string', value: '' },
        { name: 'only spaces', value: '   ' },
        { name: 'only hyphens', value: '---' },
        { name: 'grouped card digits', value: '4111 1111 1111 1111' },
        { name: 'hyphenated card digits', value: '5555-5555-5555-4444' },
        { name: 'a signed value', value: '+79927398713' },
        { name: 'a fractional representation', value: '7992739871.3' },
        { name: 'exponent notation', value: '79927398713e0' },
        { name: 'a hexadecimal prefix', value: '0x79927398713' },
        { name: 'a MOD-36 identifier', value: '27AAPFU0939F1ZV' },
    ])('rejects $name without formatting or coercion', ({ value }) => {
        expect(isValidLuhn(value)).toBe(false);
    });

    it.each([
        { name: 'a hyphen', character: '-' },
        { name: 'a zero-width space', character: '\u200b' },
        { name: 'a null character', character: '\u0000' },
        { name: 'an uppercase letter', character: 'A' },
        { name: 'a lowercase letter', character: 'a' },
        { name: 'an X check character', character: 'X' },
        { name: 'an underscore', character: '_' },
        { name: 'a plus sign', character: '+' },
        { name: 'a period', character: '.' },
        { name: 'a slash', character: '/' },
        { name: 'a Unicode dash', character: '\u2013' },
        { name: 'a full-width digit', character: '０' },
        { name: 'an Arabic-Indic digit', character: '٠' },
        { name: 'an extended Arabic-Indic digit', character: '۰' },
        { name: 'a lone surrogate', character: '\ud800' },
        { name: 'an emoji', character: '💻' },
    ])('rejects $name in every position without normalization', ({ character }) => {
        const input = '79927398713';
        for (let position = 0; position < input.length; position++) {
            const candidate = input.slice(0, position) + character + input.slice(position + 1);
            expect(isValidLuhn(candidate), JSON.stringify(candidate)).toBe(false);
        }
        expect(isValidLuhn(character + input)).toBe(false);
        expect(isValidLuhn(input + character)).toBe(false);
    });

    it('preserves long digit strings without whole-number conversion or a length cap', () => {
        const input = '0'.repeat(10000) + '79927398713';
        expect(isValidLuhn(input)).toBe(true);
        expect(isValidLuhn('0'.repeat(10000))).toBe(true);
        expect(isValidLuhn('0'.repeat(10000) + '1')).toBe(false);
        expect(input).toBe('0'.repeat(10000) + '79927398713');
    });

    it.each<RuntimeLuhnCase>([
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'a number', value: 79927398713 },
        { name: 'a bigint', value: 79927398713n },
        { name: 'a boolean', value: true },
        { name: 'NaN', value: NaN },
        { name: 'Infinity', value: Infinity },
        { name: 'a Symbol', value: Symbol('luhn') },
        { name: 'a plain object', value: {} },
        { name: 'an empty array', value: [] },
        { name: 'a string array', value: ['79927398713'] },
        { name: 'a boxed string', value: new String('79927398713') },
    ])('returns false for the non-string runtime input $name', ({ value }) => {
        expect(Reflect.apply(isValidLuhn, undefined, [value])).toBe(false);
    });

    it('does not access non-string input properties or invoke conversion methods', () => {
        const conversion = vi.fn(() => {
            throw new Error('Unexpected conversion');
        });
        const input = {
            [Symbol.toPrimitive]: conversion,
            get length() {
                return conversion();
            },
        };
        expect(Reflect.apply(isValidLuhn, undefined, [input])).toBe(false);
        expect(conversion).not.toHaveBeenCalled();
    });

    it('delegates decimal checksum calculation to the existing Luhn utility', () => {
        const checksum = vi.spyOn(luhnUtility, 'luhnChecksum');
        const input = '79927398713';
        expect(isValidLuhn(input)).toBe(true);
        expect(checksum).toHaveBeenCalledExactlyOnceWith(input);
    });

    it('returns consistent results across repeated calls', () => {
        for (let call = 0; call < 3; call++) {
            expect(isValidLuhn('79927398713')).toBe(true);
            expect(isValidLuhn('79927398714')).toBe(false);
            expect(isValidLuhn('')).toBe(false);
        }
    });

    it('exports a plain boolean primitive from the package entry point', () => {
        expect(publicIsValidLuhn).toBe(isValidLuhn);
        expect(publicIsValidLuhn('79927398713')).toBe(true);
        expect(publicIsValidLuhn('79927398714')).toBe(false);
        expectTypeOf(publicIsValidLuhn).toEqualTypeOf<(input: string) => boolean>();
    });
});

describe('isValidLuhn input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from input',
        (whitespace) => {
            const value = '79927398713';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidLuhn(candidate)).toBe(true);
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
        ['79927398713'],
        new String('79927398713'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string input (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidLuhn, undefined, [value])).toBe(false);
    });
});
