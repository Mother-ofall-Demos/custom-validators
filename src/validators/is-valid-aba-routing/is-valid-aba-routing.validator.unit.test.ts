import { describe, expect, expectTypeOf, it } from 'vitest';
import { isValidAbaRouting } from './is-valid-aba-routing.validator.ts';

// Checksum examples only; these fixtures make no claim about assignment or active status.
const CHECKSUM_EXAMPLES = [
    '021000021',
    '011000015',
    '026009593',
    '121000248',
    '122105155',
    '111000025',
    '091000019',
    '053000219',
] as const;

describe('isValidAbaRouting', () => {
    it.each(CHECKSUM_EXAMPLES)('accepts the checksum example %s', (abaNumber) => {
        expect(isValidAbaRouting(abaNumber)).toBe(true);
    });

    // Explicit synthetic fixtures isolate the three weights and checksum boundaries.
    it.each([
        ...CHECKSUM_EXAMPLES,
        '000000000',
        '100000007',
        '010000003',
        '001000009',
        '000000107',
        '000000013',
        '111111118',
        '999999992',
        '123456780',
        '987654320',
        '990000000',
    ])('checks every final digit against independent exact arithmetic for %s', (abaNumber) => {
        // Group positions directly instead of reproducing the production loop,
        // parseInt conversion, and cyclic multiplier lookup.
        const sum =
            3n *
                (BigInt(abaNumber.charAt(0)) +
                    BigInt(abaNumber.charAt(3)) +
                    BigInt(abaNumber.charAt(6))) +
            7n *
                (BigInt(abaNumber.charAt(1)) +
                    BigInt(abaNumber.charAt(4)) +
                    BigInt(abaNumber.charAt(7))) +
            BigInt(abaNumber.charAt(2)) +
            BigInt(abaNumber.charAt(5));
        const expectedCheckDigit = String((10n - (sum % 10n)) % 10n);

        expect(expectedCheckDigit).toBe(abaNumber.slice(-1));
        for (let digit = 0; digit <= 9; digit++) {
            const candidate = abaNumber.slice(0, -1) + String(digit);
            expect(isValidAbaRouting(candidate), candidate).toBe(
                String(digit) === expectedCheckDigit
            );
        }
    });

    it.each([0, 1, 2, 3, 4, 5, 6, 7, 8])(
        'detects every single-digit change at zero-based position %i',
        (position) => {
            const original = '123456780';
            for (let digit = 0; digit <= 9; digit++) {
                const candidate =
                    original.slice(0, position) + String(digit) + original.slice(position + 1);

                expect(isValidAbaRouting(candidate), candidate).toBe(
                    String(digit) === original.charAt(position)
                );
            }
        }
    );

    it.each([
        { name: 'an all-zero string', value: '000000000' },
        { name: 'a synthetic 99 prefix', value: '990000000' },
        { name: 'a synthetic 13 prefix', value: '130000006' },
    ])('accepts $name without checking prefix eligibility or assignment', ({ value }) => {
        expect(isValidAbaRouting(value)).toBe(true);
    });

    it('preserves the leading zero and original input', () => {
        const abaNumber = '021000021';

        expect(isValidAbaRouting(abaNumber)).toBe(true);
        expect(abaNumber).toBe('021000021');
        expect(isValidAbaRouting(abaNumber.slice(1))).toBe(false);
    });

    it.each([
        { name: 'an empty string', value: '' },
        { name: 'one digit', value: '0' },
        { name: 'eight digits', value: '02100002' },
        { name: 'a missing leading zero', value: '21000021' },
        { name: 'ten digits', value: '0021000021' },
        { name: 'two complete numbers', value: '021000021021000021' },
        { name: 'a long digit string', value: '0'.repeat(1000) },
        { name: 'an incorrect check digit', value: '021000022' },
        { name: 'nine ones', value: '111111111' },
        { name: 'nine nines', value: '999999999' },
        { name: 'only spaces', value: '         ' },
        { name: 'hyphen separators', value: '021-000-021' },
        { name: 'space separators', value: '021 000 021' },
    ])('rejects $name without normalization', ({ value }) => {
        expect(isValidAbaRouting(value)).toBe(false);
    });

    it.each([
        { name: 'a lowercase letter', character: 'a' },
        { name: 'an uppercase letter', character: 'A' },
        { name: 'an exponent marker', character: 'e' },
        { name: 'a hexadecimal marker', character: 'x' },
        { name: 'a plus sign', character: '+' },
        { name: 'a minus sign', character: '-' },
        { name: 'a decimal point', character: '.' },
        { name: 'a comma', character: ',' },
        { name: 'an underscore', character: '_' },
        { name: 'a slash', character: '/' },
        { name: 'an ASCII space', character: ' ' },
        { name: 'a tab', character: '\t' },
        { name: 'a newline', character: '\n' },
        { name: 'a carriage return', character: '\r' },
        { name: 'a nonbreaking space', character: '\u00a0' },
        { name: 'a byte-order mark', character: '\ufeff' },
        { name: 'a zero-width space', character: '\u200b' },
        { name: 'a null character', character: '\u0000' },
        { name: 'a Unicode dash', character: '\u2013' },
        { name: 'a full-width digit', character: '\uff10' },
        { name: 'an Arabic-Indic digit', character: '\u0660' },
        { name: 'a Devanagari digit', character: '\u0966' },
        { name: 'a superscript digit', character: '\u2070' },
        { name: 'a non-ASCII letter', character: '\u017f' },
        { name: 'a lone surrogate', character: '\ud800' },
    ])('rejects $name at every position', ({ character }) => {
        for (let position = 0; position < 9; position++) {
            const candidate = '0'.repeat(position) + character + '0'.repeat(8 - position);

            expect(isValidAbaRouting(candidate), `position ${position}`).toBe(false);
        }
    });

    it.each<{ name: string; value: unknown }>([
        { name: 'a number', value: 21000021 },
        { name: 'a bigint', value: 21000021n },
        { name: 'a boolean', value: false },
        { name: 'a symbol', value: Symbol('021000021') },
        { name: 'a plain object', value: {} },
        { name: 'an empty array', value: [] },
    ])('returns false when $name fails the runtime length check', ({ value }) => {
        expect(Reflect.apply(isValidAbaRouting, undefined, [value])).toBe(false);
    });

    it('accepts a string and returns a plain boolean', () => {
        expectTypeOf(isValidAbaRouting).toEqualTypeOf<(abaNumber: string) => boolean>();
    });
});

describe('isValidAbaRouting input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from abaNumber',
        (whitespace) => {
            const value = '021000021';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidAbaRouting(candidate)).toBe(true);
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
        ['021000021'],
        new String('021000021'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string abaNumber (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidAbaRouting, undefined, [value])).toBe(false);
    });
});
