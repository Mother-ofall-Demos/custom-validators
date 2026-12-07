import { describe, expect, expectTypeOf, it } from 'vitest';
import { isValidIssn as publicIsValidIssn } from '../../../index.ts';
import { isValidIssn } from './is-valid-issn.validator.ts';

type RuntimeIssnCase = { name: string; value: unknown };
type ThrowingIssnCase = { name: string; createInput: (error: Error) => unknown };

const ISSN = '0317-8471';
const ISSN_DIGITS = '03178471';

// Published examples plus synthetic fixtures covering every possible check value, including X.
const VALID_ISSNS = [
    ISSN,
    '0268-540X',
    '2049-3630',
    '1234-5679',
    '0000-0000',
    '0000-0019',
    '0000-0027',
    '0000-0035',
    '0000-0043',
    '0000-0051',
    '0000-006X',
    '0000-0078',
    '0000-0086',
    '0000-0094',
    '0000-0132',
] as const;

// Independent oracle: the complete eight-character weighted total must be divisible by 11.
function exactChecksumRemainder(issn: string): bigint {
    const characters = issn.slice(0, 4) + issn.slice(5);
    return (
        [...characters].reduce((sum, character, index) => {
            const value = character === 'X' ? 10n : BigInt(character);
            return sum + value * BigInt(8 - index);
        }, 0n) % 11n
    );
}

describe('isValidIssn', () => {
    it.each([
        { value: '0317-8471', expected: true },
        { value: '0317-847X', expected: false },
        { value: '0268-540X', expected: true },
        { value: '0268-5401', expected: false },
    ])('uses the complementary check value for $value', ({ value, expected }) => {
        expect(exactChecksumRemainder(value) === 0n).toBe(expected);
        expect(isValidIssn(value)).toBe(expected);
    });

    it.each(VALID_ISSNS)('accepts checksum fixture %s', (issn) => {
        expect(exactChecksumRemainder(issn)).toBe(0n);
        expect(isValidIssn(issn)).toBe(true);
    });

    it.each(VALID_ISSNS)('accepts only the correct final check character for %s', (issn) => {
        for (const checkCharacter of '0123456789X') {
            const candidate = issn.slice(0, -1) + checkCharacter;
            expect(isValidIssn(candidate), candidate).toBe(checkCharacter === issn.slice(-1));
        }
    });

    it.each([0, 1, 2, 3, 4, 5, 6])(
        'matches exact arithmetic for every digit at payload position %i',
        (position) => {
            for (const digit of '0123456789') {
                const payload = [...'0317847'];
                payload[position] = digit;
                for (const checkCharacter of '0123456789X') {
                    const digits = payload.join('');
                    const candidate = digits.slice(0, 4) + '-' + digits.slice(4) + checkCharacter;
                    expect(isValidIssn(candidate), candidate).toBe(
                        exactChecksumRemainder(candidate) === 0n
                    );
                }
            }
        }
    );

    it.each([0, 1, 3, 4, 5, 6, 7, 8, 9, 10, 1000])(
        'requires eight characters around the positional hyphen for %i zero digits',
        (length) => {
            const digits = '0'.repeat(length);
            expect(isValidIssn(digits.slice(0, 4) + '-' + digits.slice(4))).toBe(length === 8);
        }
    );

    it.each([
        '',
        '03178471',
        '0317--8471',
        '031-78471',
        '03178-471',
        '-03178471',
        '03178471-',
        'ISSN 0317-8471',
        'issn:0317-8471',
        '0268-540x',
        '1234-567A',
        '1234-X679',
        '0317-84711',
        '0317-847',
    ])('rejects unsupported formatting in %j without normalization', (issn) => {
        expect(isValidIssn(issn)).toBe(false);
    });

    it.each([':', '_', ' ', '/', '‐', '–', '—', '−', '－'])(
        'requires an ASCII hyphen instead of separator %j',
        (separator) => {
            expect(isValidIssn('0317' + separator + '8471')).toBe(false);
        }
    );

    it.each([0, 1, 2, 3, 5, 6, 7])('rejects X at payload position %i', (position) => {
        const candidate = ISSN.slice(0, position) + 'X' + ISSN.slice(position + 1);
        expect(isValidIssn(candidate)).toBe(false);
    });

    it.each([
        { name: 'a lowercase letter', character: 'a' },
        { name: 'an uppercase letter', character: 'A' },
        { name: 'a lowercase x', character: 'x' },
        { name: 'a space', character: ' ' },
        { name: 'a tab', character: '\t' },
        { name: 'a newline', character: '\n' },
        { name: 'a carriage return', character: '\r' },
        { name: 'a nonbreaking space', character: '\u00a0' },
        { name: 'a zero-width space', character: '\u200b' },
        { name: 'a Unicode line separator', character: '\u2028' },
        { name: 'a null character', character: '\0' },
        { name: 'a fullwidth digit', character: '０' },
        { name: 'an Arabic-Indic digit', character: '٠' },
        { name: 'a Cyrillic X lookalike', character: 'Х' },
        { name: 'a lone surrogate', character: '\ud800' },
    ])('rejects $name before, after or inside the number', ({ character }) => {
        const issn = '0000-0000';
        for (const position of [0, 1, 2, 3, 5, 6, 7, 8]) {
            const candidate = issn.slice(0, position) + character + issn.slice(position + 1);
            expect(isValidIssn(candidate), JSON.stringify(candidate)).toBe(false);
        }
        expect(isValidIssn(character + issn)).toBe(false);
        expect(isValidIssn(issn + character)).toBe(false);
    });

    it('checks mathematical consistency without checking ISSN assignment', () => {
        expect(isValidIssn('0000-0000')).toBe(true);
    });

    it.each<RuntimeIssnCase>([
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'a number', value: 3178471 },
        { name: 'NaN', value: NaN },
        { name: 'infinity', value: Infinity },
        { name: 'a bigint', value: 3178471n },
        { name: 'a boolean', value: true },
        { name: 'a plain object', value: {} },
        { name: 'an empty array', value: [] },
        { name: 'multiple array elements', value: [ISSN, ISSN] },
        { name: 'a nonmatching string-like object', value: { toString: () => 'invalid' } },
        {
            name: 'a boxed string with the old incorrect check character',
            value: new String('0317-847X'),
        },
    ])('returns false when $name fails the implemented checks', ({ value }) => {
        expect(Reflect.apply(isValidIssn, undefined, [value])).toBe(false);
    });

    it.each<RuntimeIssnCase>([
        { name: 'a boxed string', value: new String(ISSN) },
        {
            name: 'an object with custom conversion and replacement',
            value: { toString: () => ISSN, replace: () => ISSN_DIGITS },
        },
        {
            name: 'an object with primitive conversion and replacement',
            value: { [Symbol.toPrimitive]: () => ISSN, replace: () => ISSN_DIGITS },
        },
    ])('can accept $name through matching runtime operations', ({ value }) => {
        expect(Reflect.apply(isValidIssn, undefined, [value])).toBe(true);
    });

    it.each<RuntimeIssnCase>([
        { name: 'a Symbol', value: Symbol('issn') },
        { name: 'an object without conversion methods', value: Object.create(null) },
        { name: 'a matching single-element array without replace', value: [ISSN] },
        { name: 'a matching object without replace', value: { toString: () => ISSN } },
        { name: 'a non-callable replace method', value: { toString: () => ISSN, replace: '-' } },
        { name: 'a null normalized result', value: { toString: () => ISSN, replace: () => null } },
        {
            name: 'a Symbol payload digit',
            value: { toString: () => ISSN, replace: () => ({ length: 8, 0: Symbol('digit') }) },
        },
    ])('throws TypeError for $name when required runtime operations fail', ({ value }) => {
        expect(() => Reflect.apply(isValidIssn, undefined, [value])).toThrow(TypeError);
    });

    it.each<ThrowingIssnCase>([
        {
            name: 'input string conversion',
            createInput: (error) => ({
                [Symbol.toPrimitive]: () => {
                    throw error;
                },
            }),
        },
        {
            name: 'replace property access',
            createInput: (error) => ({
                toString: () => ISSN,
                get replace() {
                    throw error;
                },
            }),
        },
        {
            name: 'a replace call',
            createInput: (error) => ({
                toString: () => ISSN,
                replace: () => {
                    throw error;
                },
            }),
        },
        {
            name: 'normalized length access',
            createInput: (error) => ({
                toString: () => ISSN,
                replace: () => ({
                    get length() {
                        throw error;
                    },
                }),
            }),
        },
        {
            name: 'payload digit conversion',
            createInput: (error) => ({
                toString: () => ISSN,
                replace: () => ({
                    length: 8,
                    0: {
                        toString: () => {
                            throw error;
                        },
                    },
                }),
            }),
        },
    ])('propagates the original error from $name', ({ createInput }) => {
        const inputError = new Error('Cannot read ISSN');
        let receivedError: unknown;
        try {
            Reflect.apply(isValidIssn, undefined, [createInput(inputError)]);
        } catch (error) {
            receivedError = error;
        }
        expect(receivedError).toBe(inputError);
    });

    it('accepts a frozen boxed string without changing its leading zero or check character', () => {
        const issn = Object.freeze(new String('0268-540X'));
        expect(Reflect.apply(isValidIssn, undefined, [issn])).toBe(true);
        expect(issn.valueOf()).toBe('0268-540X');
    });

    it('returns consistent results across repeated calls', () => {
        for (let call = 0; call < 3; call++) {
            expect(isValidIssn(ISSN)).toBe(true);
            expect(isValidIssn('0268-540X')).toBe(true);
            expect(isValidIssn('0317-847X')).toBe(false);
        }
    });

    it('exports a plain boolean validator from the package entry point', () => {
        expect(publicIsValidIssn).toBe(isValidIssn);
        expect(publicIsValidIssn(ISSN)).toBe(true);
        expect(publicIsValidIssn('0317-847X')).toBe(false);
        expectTypeOf(publicIsValidIssn).toEqualTypeOf<(issn: string) => boolean>();
    });
});
