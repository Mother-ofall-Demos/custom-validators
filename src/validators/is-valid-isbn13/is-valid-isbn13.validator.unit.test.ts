import { describe, expect, expectTypeOf, it } from 'vitest';
import { isValidIsbn13 as publicIsValidIsbn13 } from '../../../index.ts';
import { isValidIsbn13 } from './is-valid-isbn13.validator.ts';

type RuntimeIsbnCase = { name: string; value: unknown };
type ThrowingIsbnCase = { name: string; createInput: (error: Error) => unknown };

// JSDoc examples and synthetic checksum fixtures; these do not assert assignment.
const VALID_ISBNS = [
    '9780306406157',
    '9780131103627',
    '9790000000001',
    '0000000000000',
    '0000000000017',
    '0000000000109',
    '1111111111116',
    '9999999999994',
    '1234567890128',
    '0123456789012',
] as const;

// Independent oracle: sum every digit once, then add two extra copies of positions 2, 4, …, 12.
function exactChecksumRemainder(isbn: string): bigint {
    const digits = [...isbn].map((digit) => BigInt(digit));
    const digitSum = digits.reduce((sum, digit) => sum + digit, 0n);
    const extraCopies = digits
        .filter((_, index) => index % 2 === 1)
        .reduce((sum, digit) => sum + digit + digit, 0n);
    return (digitSum + extraCopies) % 10n;
}

describe('isValidIsbn13', () => {
    it.each(VALID_ISBNS)('accepts checksum fixture %s', (isbn) => {
        expect(exactChecksumRemainder(isbn)).toBe(0n);
        expect(isValidIsbn13(isbn)).toBe(true);
    });

    it.each(VALID_ISBNS)('accepts only the correct final check digit for %s', (isbn) => {
        for (const checkDigit of '0123456789') {
            const candidate = isbn.slice(0, -1) + checkDigit;
            expect(isValidIsbn13(candidate), candidate).toBe(checkDigit === isbn.slice(-1));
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
                    expect(isValidIsbn13(candidate), candidate).toBe(
                        exactChecksumRemainder(candidate) === 0n
                    );
                }
            }
        }
    );

    it('does not validate ISBN-specific prefixes', () => {
        expect(isValidIsbn13('0000000000000')).toBe(true);
        expect(isValidIsbn13('1234567890128')).toBe(true);
    });

    it('accepts some distinct digit strings with the same check digit after a transposition', () => {
        // Swapping neighboring digits that differ by five changes the weighted sum by ten.
        for (const isbn of ['0500000000005', '5000000000005']) {
            expect(exactChecksumRemainder(isbn)).toBe(0n);
            expect(isValidIsbn13(isbn)).toBe(true);
        }
    });

    it.each([
        '978-0-306-40615-7',
        '--9780306406157--',
        '978--030---6406157',
        '9-7-8-0-3-0-6-4-0-6-1-5-7',
        '0-000-00000000-0',
        '123-456-789-012-8',
    ])('accepts ASCII hyphens without checking their positions in %s', (isbn) => {
        expect(isValidIsbn13(isbn)).toBe(true);
    });

    it('removes repeated ASCII hyphens before, after or inside a valid ISBN', () => {
        for (const isbn of ['9780306406157', '1234567890128']) {
            for (let position = 0; position <= isbn.length; position++) {
                for (const separator of ['-', '---']) {
                    const candidate = isbn.slice(0, position) + separator + isbn.slice(position);
                    expect(isValidIsbn13(candidate), candidate).toBe(true);
                }
            }
        }
    });

    it.each([0, 1, 11, 12, 13, 14, 15, 1000])(
        'requires exactly thirteen digits for an all-zero string of length %i',
        (length) => {
            expect(isValidIsbn13('0'.repeat(length))).toBe(length === 13);
        }
    );

    it.each([
        { name: 'only hyphens', value: '-------------' },
        { name: 'a missing check digit', value: '978030640615' },
        { name: 'an extra leading digit', value: '09780306406157' },
        { name: 'an extra trailing digit', value: '97803064061570' },
        { name: 'a missing digit after removing hyphens', value: '978-0-306-40615-' },
        { name: 'a hyphen replacing a digit', value: '-780306406157' },
        { name: 'an ISBN-10', value: '0306406152' },
        { name: 'an ISBN-10 with an X check character', value: '080442957X' },
        { name: 'two concatenated ISBNs', value: '97803064061579780306406157' },
        { name: 'a long input', value: '9780306406157'.repeat(1000) },
        { name: 'an incorrect numeric checksum', value: '9780306406158' },
        { name: 'an uppercase X check character', value: '978030640615X' },
        { name: 'a lowercase x check character', value: '978030640615x' },
        { name: 'a label prefix', value: 'ISBN:9780306406157' },
        { name: 'space-separated groups', value: '978 0 306 40615 7' },
        { name: 'surrounding spaces', value: ' 9780306406157 ' },
    ])('rejects $name', ({ value }) => {
        expect(isValidIsbn13(value)).toBe(false);
    });

    it.each([
        { name: 'an ASCII space', character: ' ' },
        { name: 'a tab', character: '\t' },
        { name: 'a newline', character: '\n' },
        { name: 'a carriage return', character: '\r' },
        { name: 'a nonbreaking space', character: '\u00a0' },
        { name: 'a Unicode line separator', character: '\u2028' },
        { name: 'a Unicode paragraph separator', character: '\u2029' },
        { name: 'a zero-width space', character: '\u200b' },
        { name: 'a byte-order mark', character: '\ufeff' },
        { name: 'a null character', character: '\u0000' },
        { name: 'an uppercase X', character: 'X' },
        { name: 'a lowercase x', character: 'x' },
        { name: 'another uppercase letter', character: 'A' },
        { name: 'a lowercase letter', character: 'a' },
        { name: 'a plus sign', character: '+' },
        { name: 'a decimal point', character: '.' },
        { name: 'a slash', character: '/' },
        { name: 'an underscore', character: '_' },
        { name: 'a full-width digit', character: '０' },
        { name: 'an Arabic-Indic digit', character: '٠' },
        { name: 'a full-width X', character: 'Ｘ' },
        { name: 'a Greek X lookalike', character: 'Χ' },
        { name: 'a Unicode hyphen', character: '\u2010' },
        { name: 'an en dash', character: '\u2013' },
        { name: 'a lone surrogate', character: '\ud800' },
    ])('rejects $name in every position without normalization', ({ character }) => {
        const isbn = '0000000000000';
        for (let position = 0; position < isbn.length; position++) {
            const candidate = isbn.slice(0, position) + character + isbn.slice(position + 1);
            expect(candidate).toHaveLength(13);
            expect(isValidIsbn13(candidate), JSON.stringify(candidate)).toBe(false);
        }
        expect(isValidIsbn13(character + isbn)).toBe(false);
        expect(isValidIsbn13(isbn + character)).toBe(false);
    });

    it.each(['\u2010', '\u2011', '\u2013', '\u2014', '\u2212', '\uff0d'])(
        'does not remove Unicode separator %j',
        (separator) => {
            expect(isValidIsbn13(['978', '0', '306', '40615', '7'].join(separator))).toBe(false);
        }
    );

    it.each<RuntimeIsbnCase>([
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'a number', value: 9780306406157 },
        { name: 'a bigint', value: 9780306406157n },
        { name: 'a boolean', value: true },
        { name: 'NaN', value: NaN },
        { name: 'Infinity', value: Infinity },
        { name: 'a Symbol', value: Symbol('isbn') },
        { name: 'a plain object', value: {} },
        { name: 'an empty array', value: [] },
        { name: 'an ISBN array', value: ['9780306406157'] },
        { name: 'a non-callable split method', value: { split: '-' } },
        { name: 'a null split result', value: { split: () => null } },
        { name: 'a split result without join', value: { split: () => ({}) } },
        { name: 'a non-callable join method', value: { split: () => ({ join: '' }) } },
        { name: 'a null join result', value: { split: () => ({ join: () => null }) } },
    ])('throws TypeError for $name when required string operations fail', ({ value }) => {
        expect(() => Reflect.apply(isValidIsbn13, undefined, [value])).toThrow(TypeError);
    });

    it('accepts a frozen boxed string without changing its spelling', () => {
        const isbn = Object.freeze(new String('978-0-306-40615-7'));
        expect(Reflect.apply(isValidIsbn13, undefined, [isbn])).toBe(true);
        expect(isbn.valueOf()).toBe('978-0-306-40615-7');
    });

    it('returns false for a boxed string with an invalid checksum', () => {
        expect(Reflect.apply(isValidIsbn13, undefined, [new String('9780306406158')])).toBe(false);
    });

    it('checks the string produced by a custom runtime split/join chain', () => {
        const value = { split: () => ['978', '0', '306', '40615', '7'] };
        expect(Reflect.apply(isValidIsbn13, undefined, [value])).toBe(true);
    });

    it.each<ThrowingIsbnCase>([
        {
            name: 'split property access',
            createInput: (error) => ({
                get split() {
                    throw error;
                },
            }),
        },
        {
            name: 'a split call',
            createInput: (error) => ({
                split: () => {
                    throw error;
                },
            }),
        },
        {
            name: 'join property access',
            createInput: (error) => ({
                split: () => ({
                    get join() {
                        throw error;
                    },
                }),
            }),
        },
        {
            name: 'a join call',
            createInput: (error) => ({
                split: () => ({
                    join: () => {
                        throw error;
                    },
                }),
            }),
        },
        {
            name: 'string conversion inside join',
            createInput: (error) => ({
                split: () => [
                    {
                        toString: () => {
                            throw error;
                        },
                    },
                ],
            }),
        },
    ])('propagates the original error from $name', ({ createInput }) => {
        const inputError = new Error('Cannot read ISBN');
        let receivedError: unknown;
        try {
            Reflect.apply(isValidIsbn13, undefined, [createInput(inputError)]);
        } catch (error) {
            receivedError = error;
        }
        expect(receivedError).toBe(inputError);
    });

    it('returns consistent results across repeated calls', () => {
        for (let call = 0; call < 3; call++) {
            expect(isValidIsbn13('978-0-306-40615-7')).toBe(true);
            expect(isValidIsbn13('9780306406158')).toBe(false);
            expect(isValidIsbn13('0000000000000')).toBe(true);
        }
    });

    it('exports a plain boolean validator from the package entry point', () => {
        expect(publicIsValidIsbn13).toBe(isValidIsbn13);
        expect(publicIsValidIsbn13('9780306406157')).toBe(true);
        expect(publicIsValidIsbn13('9780306406158')).toBe(false);
        expectTypeOf(publicIsValidIsbn13).toEqualTypeOf<(isbn: string) => boolean>();
    });
});
