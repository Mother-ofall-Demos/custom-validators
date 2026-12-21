import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import { isValidEan8 as publicIsValidEan8 } from '../../../index.ts';
import { isValidEan8 } from './is-valid-ean8.validator.ts';

type RuntimeEanCase = { name: string; value: unknown };

// Checksum fixtures only; these do not assert GS1 allocation or product existence.
const VALID_EANS = [
    '96385074',
    '12345670',
    '00000000',
    '00000017',
    '00000109',
    '10000007',
    '11111115',
    '99999995',
] as const;

// Independent oracle: sum all digits once and add two extra copies of positions 1, 3, 5, 7.
function exactChecksumRemainder(ean: string): bigint {
    const digits = [...ean].map((digit) => BigInt(digit));
    const digitSum = digits.reduce((sum, digit) => sum + digit, 0n);
    const oddPositionSum = digits
        .filter((_, index) => index % 2 === 0)
        .reduce((sum, digit) => sum + digit, 0n);
    return (digitSum + 2n * oddPositionSum) % 10n;
}

describe('isValidEan8', () => {
    it.each(VALID_EANS)('accepts checksum fixture %s', (ean) => {
        expect(exactChecksumRemainder(ean)).toBe(0n);
        expect(isValidEan8(ean)).toBe(true);
    });

    it.each(VALID_EANS)('compares the supplied check digit for %s', (ean) => {
        for (const checkDigit of '0123456789') {
            const candidate = ean.slice(0, -1) + checkDigit;
            expect(isValidEan8(candidate), candidate).toBe(checkDigit === ean.slice(-1));
        }
    });

    it.each([0, 1, 2, 3, 4, 5, 6])(
        'matches exact arithmetic for every digit at payload position %i',
        (position) => {
            for (const digit of '0123456789') {
                const payload = [...'1234567'];
                payload[position] = digit;
                for (const checkDigit of '0123456789') {
                    const candidate = payload.join('') + checkDigit;
                    expect(isValidEan8(candidate), candidate).toBe(
                        exactChecksumRemainder(candidate) === 0n
                    );
                }
            }
        }
    );

    it.each(['12345678', '00000019', '00000107', '10000009'])(
        'rejects %s calculated with reversed positional weights',
        (ean) => {
            expect(isValidEan8(ean)).toBe(false);
        }
    );

    it('sums weighted products without reducing their decimal digits', () => {
        // The payload products total 86, including 27, 15 and 21; digit reduction gives 41.
        expect(isValidEan8('96385074')).toBe(true);
        expect(isValidEan8('96385079')).toBe(false);
    });

    it.each([0, 1, 6, 7, 8, 9, 10, 12, 13, 14, 1000])(
        'requires exactly eight digits for an all-zero input of length %i',
        (length) => {
            expect(isValidEan8('0'.repeat(length))).toBe(length === 8);
        }
    );

    it.each([
        '9638507',
        '963850740',
        '9780306406157',
        '9638-5074',
        '9638 5074',
        'EAN:96385074',
        '９６３８５０７４',
        '٩٦٣٨٥٠٧٤',
    ])('rejects unsupported formatting in %j without normalization', (ean) => {
        expect(isValidEan8(ean)).toBe(false);
    });

    it.each([
        { name: 'a letter', character: 'a' },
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
        { name: 'a fullwidth digit', character: '９' },
        { name: 'an Arabic-Indic digit', character: '٩' },
        { name: 'a Unicode minus sign', character: '−' },
        { name: 'an emoji', character: '😀' },
        { name: 'a lone surrogate', character: '\ud800' },
    ])('rejects $name at every position', ({ character }) => {
        const ean = '96385074';
        for (let position = 0; position < ean.length; position++) {
            const candidate = ean.slice(0, position) + character + ean.slice(position + 1);
            expect(isValidEan8(candidate), JSON.stringify(candidate)).toBe(false);
        }
    });

    it.each([
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'a number', value: 96385074 },
        { name: 'zero', value: 0 },
        { name: 'NaN', value: NaN },
        { name: 'infinity', value: Infinity },
        { name: 'a bigint', value: 96385074n },
        { name: 'true', value: true },
        { name: 'false', value: false },
        { name: 'a symbol', value: Symbol('96385074') },
        { name: 'a boxed string', value: new String('96385074') },
        { name: 'an array', value: [...'96385074'] },
        { name: 'an object', value: { length: 8, toString: () => '96385074' } },
        { name: 'a function', value: () => '96385074' },
    ] satisfies RuntimeEanCase[])('rejects $name without runtime coercion', ({ value }) => {
        expect(Reflect.apply(isValidEan8, undefined, [value])).toBe(false);
    });

    it('does not inspect properties or call conversion hooks on non-string inputs', () => {
        const fail = vi.fn(() => {
            throw new Error('Unexpected input access');
        });
        const input = {
            get length() {
                return fail();
            },
            toString: fail,
            [Symbol.toPrimitive]: fail,
        };

        expect(Reflect.apply(isValidEan8, undefined, [input])).toBe(false);
        expect(fail).not.toHaveBeenCalled();
    });

    it('exports the validator from the package entry point with its string signature', () => {
        expect(publicIsValidEan8).toBe(isValidEan8);
        expect(publicIsValidEan8('96385074')).toBe(true);
        expect(publicIsValidEan8('96385075')).toBe(false);
        expectTypeOf(publicIsValidEan8).toEqualTypeOf<(ean: string) => boolean>();
    });
});

describe('isValidEan8 input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from ean',
        (whitespace) => {
            const value = '96385074';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidEan8(candidate)).toBe(true);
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
        ['96385074'],
        new String('96385074'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string ean (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidEan8, undefined, [value])).toBe(false);
    });
});
