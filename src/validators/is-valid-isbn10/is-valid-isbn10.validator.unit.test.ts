import { describe, expect, expectTypeOf, it } from 'vitest';
import { isValidIsbn10 as publicIsValidIsbn10 } from '../../../index.ts';
import { isValidIsbn10 } from './is-valid-isbn10.validator.ts';

// Includes the JSDoc examples and synthetic checksum fixtures, without asserting assignment.
const VALID_ISBNS = [
    '0306406152',
    '080442957X',
    '0000000000',
    '0000000019',
    '000000006X',
    '1111111111',
    '9999999999',
    '123456789X',
    '9876543210',
    '0123456789',
] as const;

// Independent oracle for ten supported characters: summing running totals gives weights 10–1.
function cumulativeChecksumRemainder(isbn: string): bigint {
    let runningTotal = 0n;
    let total = 0n;
    for (const character of isbn) {
        runningTotal += character === 'X' ? 10n : BigInt(character);
        total += runningTotal;
    }
    return total % 11n;
}

describe('isValidIsbn10', () => {
    it.each(VALID_ISBNS)('accepts checksum fixture %s', (isbn) => {
        expect(cumulativeChecksumRemainder(isbn)).toBe(0n);
        expect(isValidIsbn10(isbn)).toBe(true);
    });

    it.each(VALID_ISBNS)('accepts only the correct final check character for %s', (isbn) => {
        for (const checkCharacter of '0123456789X') {
            const candidate = isbn.slice(0, -1) + checkCharacter;
            expect(isValidIsbn10(candidate), candidate).toBe(checkCharacter === isbn.slice(-1));
        }
    });

    it.each([0, 1, 2, 3, 4, 5, 6, 7, 8])(
        'matches exact cumulative arithmetic for every digit at payload position %i',
        (position) => {
            for (const digit of '0123456789') {
                const payload = [...'123456789'];
                payload[position] = digit;
                for (const checkCharacter of '0123456789X') {
                    const candidate = payload.join('') + checkCharacter;
                    expect(isValidIsbn10(candidate), candidate).toBe(
                        cumulativeChecksumRemainder(candidate) === 0n
                    );
                }
            }
        }
    );

    it('rejects transpositions of adjacent distinct digits', () => {
        const isbn = '0306406152';
        for (let position = 0; position < isbn.length - 1; position++) {
            const candidate =
                isbn.slice(0, position) +
                isbn.charAt(position + 1) +
                isbn.charAt(position) +
                isbn.slice(position + 2);
            expect(isValidIsbn10(candidate), candidate).toBe(false);
        }
    });

    it.each([
        '0-306-40615-2',
        '0-8044-2957-X',
        '--0306406152--',
        '030--640---6152',
        '0-3-0-6-4-0-6-1-5-2',
        '0-000-00000-0',
    ])('accepts ASCII hyphens without checking their positions in %s', (isbn) => {
        expect(isValidIsbn10(isbn)).toBe(true);
    });

    it('removes any number of ASCII hyphens before, after or inside a valid ISBN', () => {
        for (const isbn of ['0306406152', '080442957X']) {
            for (let position = 0; position <= isbn.length; position++) {
                for (const separator of ['-', '---']) {
                    const candidate = isbn.slice(0, position) + separator + isbn.slice(position);
                    expect(isValidIsbn10(candidate), candidate).toBe(true);
                }
            }
        }
    });

    it.each([
        { name: 'an empty string', value: '' },
        { name: 'only hyphens', value: '----------' },
        { name: 'one digit', value: '0' },
        { name: 'a missing check character', value: '030640615' },
        { name: 'an extra leading digit', value: '00306406152' },
        { name: 'an extra trailing digit', value: '03064061520' },
        { name: 'a missing digit after removing hyphens', value: '0-306-40615-' },
        { name: 'a hyphen replacing a digit', value: '-306406152' },
        { name: 'an ISBN-13', value: '9780306406157' },
        { name: 'a hyphenated ISBN-13', value: '978-0-306-40615-7' },
        { name: 'two concatenated ISBNs', value: '03064061520306406152' },
        { name: 'a long input', value: '0306406152'.repeat(1000) },
        { name: 'an incorrect numeric checksum', value: '0306406153' },
        { name: 'X replacing a numeric check digit', value: '030640615X' },
        { name: 'a numeric digit replacing X', value: '0804429570' },
        { name: 'a lowercase x check character', value: '080442957x' },
        { name: 'a label prefix', value: 'ISBN:0306406152' },
    ])('rejects $name', ({ value }) => {
        expect(isValidIsbn10(value)).toBe(false);
    });

    it.each([0, 1, 2, 3, 4, 5, 6, 7, 8])(
        'rejects uppercase X at payload position %i instead of interpreting it as ten',
        (position) => {
            const isbn = '0000000000';
            expect(isValidIsbn10(isbn.slice(0, position) + 'X' + isbn.slice(position + 1))).toBe(
                false
            );
        }
    );

    it.each([
        { name: 'a zero-width space', character: '\u200b' },
        { name: 'a null character', character: '\u0000' },
        { name: 'a lowercase x', character: 'x' },
        { name: 'an uppercase letter other than X', character: 'A' },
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
        const isbn = '0000000000';
        for (let position = 0; position < isbn.length; position++) {
            const candidate = isbn.slice(0, position) + character + isbn.slice(position + 1);
            expect(candidate).toHaveLength(10);
            expect(isValidIsbn10(candidate), JSON.stringify(candidate)).toBe(false);
        }
        expect(isValidIsbn10(character + isbn)).toBe(false);
        expect(isValidIsbn10(isbn + character)).toBe(false);
    });

    it.each(['\u2010', '\u2011', '\u2013', '\u2014', '\u2212', '\uff0d'])(
        'does not remove Unicode separator %j',
        (separator) => {
            expect(isValidIsbn10(['0', '306', '40615', '2'].join(separator))).toBe(false);
        }
    );

    it('returns false for a boxed string with an invalid checksum', () => {
        expect(Reflect.apply(isValidIsbn10, undefined, [new String('0306406153')])).toBe(false);
    });

    it('returns consistent results across repeated calls', () => {
        for (let call = 0; call < 3; call++) {
            expect(isValidIsbn10('0-306-40615-2')).toBe(true);
            expect(isValidIsbn10('0306406153')).toBe(false);
            expect(isValidIsbn10('080442957X')).toBe(true);
        }
    });

    it('exports a plain boolean validator from the package entry point', () => {
        expect(publicIsValidIsbn10).toBe(isValidIsbn10);
        expect(publicIsValidIsbn10('0306406152')).toBe(true);
        expect(publicIsValidIsbn10('0306406153')).toBe(false);
        expectTypeOf(publicIsValidIsbn10).toEqualTypeOf<(isbn: string) => boolean>();
    });
});

describe('isValidIsbn10 input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from isbn',
        (whitespace) => {
            const value = '0306406152';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidIsbn10(candidate)).toBe(true);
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
        ['0306406152'],
        new String('0306406152'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string isbn (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidIsbn10, undefined, [value])).toBe(false);
    });
});
