import { describe, expect, expectTypeOf, it } from 'vitest';
import { isValidEan13 as publicIsValidEan13 } from '../../../index.ts';
import { isValidEan13 } from './is-valid-ean13.validator.ts';

type RuntimeEanCase = { name: string; value: unknown };

// JSDoc examples and synthetic checksum fixtures; these do not assert GS1 allocation.
const VALID_EANS = [
    '6291041500213',
    '4006381333931',
    '5901234123457',
    '9780306406157',
    '0000000000000',
    '0000000000017',
    '0000000000109',
    '1000000000009',
    '1111111111116',
    '9999999999994',
    '1234567890128',
    '0123456789012',
] as const;

// Independent oracle: sum all digits once and add two extra copies of positions 2, 4, …, 12.
function exactChecksumRemainder(ean13: string): bigint {
    const digits = [...ean13].map((digit) => BigInt(digit));
    const digitSum = digits.reduce((sum, digit) => sum + digit, 0n);
    const evenPositionSum = digits
        .filter((_, index) => index % 2 === 1)
        .reduce((sum, digit) => sum + digit, 0n);
    return (digitSum + 2n * evenPositionSum) % 10n;
}

describe('isValidEan13', () => {
    it.each(VALID_EANS)('accepts checksum fixture %s', (ean13) => {
        expect(exactChecksumRemainder(ean13)).toBe(0n);
        expect(isValidEan13(ean13)).toBe(true);
    });

    it.each(VALID_EANS)('accepts only the correct final check digit for %s', (ean13) => {
        for (const checkDigit of '0123456789') {
            const candidate = ean13.slice(0, -1) + checkDigit;
            expect(isValidEan13(candidate), candidate).toBe(checkDigit === ean13.slice(-1));
        }
    });

    it.each([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])(
        'matches exact arithmetic for every digit at payload position %i',
        (position) => {
            for (const digit of '0123456789') {
                const payload = [...'123456789012'];
                payload[position] = digit;
                for (const checkDigit of '0123456789') {
                    const candidate = payload.join('') + checkDigit;
                    expect(isValidEan13(candidate), candidate).toBe(
                        exactChecksumRemainder(candidate) === 0n
                    );
                }
            }
        }
    );

    it.each(['1234567890120', '0000000000019', '0000000000107', '1000000000007'])(
        'rejects %s calculated with reversed positional weights',
        (ean13) => {
            expect(exactChecksumRemainder(ean13)).not.toBe(0n);
            expect(isValidEan13(ean13)).toBe(false);
        }
    );

    it('sums weighted products without reducing their decimal digits', () => {
        // The weighted payload sum for 629104150021 is 57; digit reduction would give 39.
        expect(isValidEan13('6291041500213')).toBe(true);
        expect(isValidEan13('6291041500211')).toBe(false);
    });

    it('checks mathematical consistency without checking GS1 prefix allocation', () => {
        expect(isValidEan13('0000000000000')).toBe(true);
        expect(isValidEan13('1234567890128')).toBe(true);
    });

    it.each([0, 1, 8, 10, 11, 12, 13, 14, 15, 16, 1000])(
        'requires exactly thirteen digits for an all-zero input of length %i',
        (length) => {
            expect(isValidEan13('0'.repeat(length))).toBe(length === 13);
        }
    );

    it.each([
        '629104150021',
        '62910415002130',
        '96385074',
        '629104-1500213',
        '629104 1500213',
        '629104–1500213',
        'EAN:6291041500213',
        '６２９１０４１５００２１３',
        '٦٢٩١٠٤١٥٠٠٢١٣',
    ])('rejects unsupported formatting in %j without normalization', (ean13) => {
        expect(isValidEan13(ean13)).toBe(false);
    });

    it.each([
        { name: 'a lowercase letter', character: 'a' },
        { name: 'an uppercase letter', character: 'A' },
        { name: 'an X check character', character: 'X' },
        { name: 'a space', character: ' ' },
        { name: 'a hyphen', character: '-' },
        { name: 'a plus sign', character: '+' },
        { name: 'a decimal point', character: '.' },
        { name: 'a tab', character: '\t' },
        { name: 'a newline', character: '\n' },
        { name: 'a carriage return', character: '\r' },
        { name: 'a null character', character: '\0' },
        { name: 'a nonbreaking space', character: '\u00a0' },
        { name: 'a zero-width space', character: '\u200b' },
        { name: 'a Unicode line separator', character: '\u2028' },
        { name: 'a Unicode paragraph separator', character: '\u2029' },
        { name: 'a fullwidth digit', character: '０' },
        { name: 'an Arabic-Indic digit', character: '٠' },
        { name: 'a Unicode minus sign', character: '−' },
        { name: 'an emoji', character: '😀' },
        { name: 'a lone surrogate', character: '\ud800' },
    ])('rejects $name at every position', ({ character }) => {
        const ean13 = '0000000000000';
        for (let position = 0; position < ean13.length; position++) {
            const candidate = ean13.slice(0, position) + character + ean13.slice(position + 1);
            expect(isValidEan13(candidate), JSON.stringify(candidate)).toBe(false);
        }
    });

    it.each<RuntimeEanCase>([
        { name: 'a number', value: 6291041500213 },
        { name: 'zero', value: 0 },
        { name: 'NaN', value: NaN },
        { name: 'infinity', value: Infinity },
        { name: 'a bigint', value: 6291041500213n },
        { name: 'true', value: true },
        { name: 'false', value: false },
        { name: 'a symbol', value: Symbol('6291041500213') },
        { name: 'a plain object', value: {} },
        { name: 'an empty array', value: [] },
        { name: 'a digit array', value: [...'6291041500213'] },
        { name: 'a string-valued length', value: { length: '13' } },
        { name: 'a function', value: () => '6291041500213' },
    ])('returns false for $name under the existing runtime guards', ({ value }) => {
        expect(Reflect.apply(isValidEan13, undefined, [value])).toBe(false);
    });

    it('returns false for a boxed string with an invalid checksum', () => {
        expect(Reflect.apply(isValidEan13, undefined, [new String('6291041500214')])).toBe(false);
    });

    it('returns consistent results across repeated calls', () => {
        for (let call = 0; call < 3; call++) {
            expect(isValidEan13('6291041500213')).toBe(true);
            expect(isValidEan13('6291041500214')).toBe(false);
            expect(isValidEan13('0000000000000')).toBe(true);
        }
    });

    it('exports a plain boolean validator from the package entry point', () => {
        expect(publicIsValidEan13).toBe(isValidEan13);
        expect(publicIsValidEan13('6291041500213')).toBe(true);
        expect(publicIsValidEan13('6291041500214')).toBe(false);
        expectTypeOf(publicIsValidEan13).toEqualTypeOf<(ean13: string) => boolean>();
        expectTypeOf(isValidEan13('6291041500213')).toEqualTypeOf<boolean>();
    });
});

describe('isValidEan13 input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from ean13',
        (whitespace) => {
            const value = '6291041500213';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidEan13(candidate)).toBe(true);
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
        ['6291041500213'],
        new String('6291041500213'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string ean13 (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidEan13, undefined, [value])).toBe(false);
    });
});
