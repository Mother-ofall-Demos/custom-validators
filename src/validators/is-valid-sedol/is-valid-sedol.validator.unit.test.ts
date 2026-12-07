import { describe, expect, expectTypeOf, it } from 'vitest';
import { isValidSedol as publicIsValidSedol } from '../../../index.ts';
import { isValidSedol } from './is-valid-sedol.validator.ts';

const VALID_SEDOLS = [
    '0263494',
    '2046251',
    'B0WNLY7',
    // Synthetic arithmetic fixtures; these do not establish allocation.
    '0000000',
    '0000011',
    '9999994',
    'B000009',
    'X000007',
    'Y000006',
    'ZZZZZZ0',
] as const;

// Test-only oracle for six-character ASCII payloads. Alphabet lookup, exact
// BigInt arithmetic and an explicit weighted expression avoid the production
// parseInt conversion and indexed weight array.
function withSedolCheckDigit(payload: string): string {
    const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const value = (position: number): bigint => BigInt(alphabet.indexOf(payload.charAt(position)));
    const sum = value(0) + 3n * value(1) + value(2) + 7n * value(3) + 3n * value(4) + 9n * value(5);
    return payload + String((10n - (sum % 10n)) % 10n);
}

describe('isValidSedol', () => {
    it.each(VALID_SEDOLS)('accepts the independently checked SEDOL %s', (sedol) => {
        expect(withSedolCheckDigit(sedol.slice(0, 6))).toBe(sedol);
        expect(isValidSedol(sedol)).toBe(true);
    });

    it.each(VALID_SEDOLS)('rejects every incorrect final digit for %s', (sedol) => {
        for (let digit = 0; digit <= 9; digit++) {
            const candidate = sedol.slice(0, 6) + String(digit);
            expect(isValidSedol(candidate), candidate).toBe(String(digit) === sedol.slice(-1));
        }
    });

    it.each([0, 1, 2, 3, 4, 5])(
        'checks every permitted character and final digit at payload position %i',
        (position) => {
            for (const character of '0123456789BCDFGHJKLMNPQRSTVWXYZ') {
                const payload = [...'B00000'];
                payload[position] = character;
                const sedol = withSedolCheckDigit(payload.join(''));
                for (let digit = 0; digit <= 9; digit++) {
                    const candidate = sedol.slice(0, 6) + String(digit);
                    expect(isValidSedol(candidate), candidate).toBe(
                        String(digit) === sedol.slice(-1)
                    );
                }
            }
        }
    );

    it.each([...'AEIOU'])('rejects the vowel %s at every payload position', (vowel) => {
        for (let position = 0; position < 6; position++) {
            const payload = [...'B00000'];
            payload[position] = vowel;
            const candidate = withSedolCheckDigit(payload.join(''));
            expect(isValidSedol(candidate), candidate).toBe(false);
        }
    });

    it.each([1, 2, 3, 4, 5])(
        'rejects letters at position %i when the first character is numeric',
        (position) => {
            for (const firstDigit of '09') {
                for (const character of 'BXZ') {
                    const payload = [...`${firstDigit}00000`];
                    payload[position] = character;
                    const candidate = withSedolCheckDigit(payload.join(''));
                    expect(isValidSedol(candidate), candidate).toBe(false);
                }
            }
        }
    );

    it.each([
        { name: 'an empty string', value: '' },
        { name: 'one digit', value: '0' },
        { name: 'a numeric payload without its check digit', value: '026349' },
        { name: 'an alphanumeric payload without its check digit', value: 'B0WNLY' },
        { name: 'eight characters', value: '00263494' },
        { name: 'a numeric checksum failure', value: '0263495' },
        { name: 'an alphanumeric checksum failure', value: 'B0WNLY8' },
        { name: 'an altered numeric payload', value: '1263494' },
        { name: 'an altered alphanumeric payload', value: 'C0WNLY7' },
        { name: 'transposed differently weighted digits', value: '2064251' },
        { name: 'a numeric prefix followed by a letter', value: '0B00007' },
        { name: 'an alphabetic check character', value: 'B0WNLYX' },
        { name: 'a lowercase first character', value: 'b0WNLY7' },
        { name: 'a lowercase interior character', value: 'B0WNLy7' },
        { name: 'entirely lowercase letters', value: 'b0wnly7' },
        { name: 'a label prefix', value: 'SEDOL:0263494' },
        { name: 'an extra leading space', value: ' 0263494' },
        { name: 'an extra trailing space', value: '0263494 ' },
        { name: 'an inserted hyphen', value: '026-3494' },
        { name: 'a leading space replacing a zero', value: ' 263494' },
        { name: 'an internal space', value: '026 494' },
        { name: 'a trailing space replacing a zero check digit', value: '000000 ' },
        { name: 'a tab', value: '\t263494' },
        { name: 'an internal newline', value: 'B0\nNLY7' },
        { name: 'a trailing newline replacing a zero check digit', value: '000000\n' },
        { name: 'an extra trailing newline', value: '0263494\n' },
        { name: 'a carriage return', value: '000000\r' },
        { name: 'a nonbreaking space', value: '\u00a0263494' },
        { name: 'a byte-order mark', value: '\ufeff263494' },
        { name: 'a null character', value: 'B0\u0000NLY7' },
        { name: 'a hyphen replacing a digit', value: '026-494' },
        { name: 'a Unicode dash', value: '026\u2013494' },
        { name: 'a plus sign', value: '+263494' },
        { name: 'a decimal point', value: '026.494' },
        { name: 'an asterisk', value: 'B0*NLY7' },
        { name: 'an at sign', value: 'B0@NLY7' },
        { name: 'a hash sign', value: 'B0#NLY7' },
        { name: 'a full-width digit', value: '０263494' },
        { name: 'an Arabic-Indic digit', value: '٠263494' },
        { name: 'a full-width check digit', value: '026349４' },
        { name: 'a full-width letter', value: 'Ｂ0WNLY7' },
        { name: 'a Greek letter lookalike', value: 'Β0WNLY7' },
        { name: 'a non-ASCII letter that uppercases to ASCII', value: 'B0WNLſ7' },
    ])('rejects $name without normalization', ({ value }) => {
        expect(isValidSedol(value)).toBe(false);
    });

    it.each<{ name: string; value: unknown }>([
        { name: 'a numeric primitive', value: 2046251 },
        { name: 'zero', value: 0 },
        { name: 'NaN', value: NaN },
        { name: 'infinity', value: Infinity },
        { name: 'a bigint', value: 2046251n },
        { name: 'a boolean', value: true },
        { name: 'a symbol', value: Symbol('0263494') },
        { name: 'a plain object', value: {} },
        { name: 'an empty array', value: [] },
        { name: 'a single-element array', value: ['0263494'] },
        { name: 'a character array with comma-separated string conversion', value: [...'0263494'] },
        { name: 'a boxed number', value: new Number(2046251) },
        { name: 'an incorrect boxed string', value: new String('0263495') },
        { name: 'a string-valued length', value: { length: '7', toString: () => '0263494' } },
        {
            name: 'an invalid string representation',
            value: { length: 7, toString: () => 'B0WNLYX' },
        },
    ])('returns false for $name at runtime', ({ value }) => {
        expect(Reflect.apply(isValidSedol, undefined, [value])).toBe(false);
    });

    it.each<{ name: string; value: unknown }>([
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'a matching non-iterable object', value: { length: 7, toString: () => '0263494' } },
        {
            name: 'a symbol-valued string conversion',
            value: { length: 7, [Symbol.toPrimitive]: () => Symbol('0263494') },
        },
        {
            name: 'a non-callable iterator',
            value: { length: 7, toString: () => '0263494', [Symbol.iterator]: 7 },
        },
        {
            name: 'a symbol yielded for checksum conversion',
            value: {
                length: 7,
                toString: () => '0263494',
                [Symbol.iterator]: () => [Symbol('0')][Symbol.iterator](),
            },
        },
    ])('throws TypeError for $name at runtime', ({ value }) => {
        expect(() => Reflect.apply(isValidSedol, undefined, [value])).toThrow(TypeError);
    });

    it.each<{ name: string; createInput: (error: Error) => unknown }>([
        {
            name: 'length access',
            createInput: (error) => ({
                get length() {
                    throw error;
                },
            }),
        },
        {
            name: 'string conversion',
            createInput: (error) => ({
                length: 7,
                toString: () => {
                    throw error;
                },
            }),
        },
        {
            name: 'iterator access',
            createInput: (error) => ({
                length: 7,
                toString: () => '0263494',
                get [Symbol.iterator]() {
                    throw error;
                },
            }),
        },
        {
            name: 'iteration',
            createInput: (error) => ({
                length: 7,
                toString: () => '0263494',
                [Symbol.iterator]: () => ({
                    next: () => {
                        throw error;
                    },
                }),
            }),
        },
        {
            name: 'yielded character conversion',
            createInput: (error) => ({
                length: 7,
                toString: () => '0263494',
                [Symbol.iterator]: () =>
                    [
                        {
                            toString: () => {
                                throw error;
                            },
                        },
                    ][Symbol.iterator](),
            }),
        },
    ])('propagates the original error from $name', ({ createInput }) => {
        const inputError = new Error('Cannot read SEDOL');
        let receivedError: unknown;
        try {
            Reflect.apply(isValidSedol, undefined, [createInput(inputError)]);
        } catch (error) {
            receivedError = error;
        }
        expect(receivedError).toBe(inputError);
    });

    it('accepts a frozen boxed string while preserving its leading zero', () => {
        const sedol = Object.freeze(new String('0263494'));
        expect(Reflect.apply(isValidSedol, undefined, [sedol])).toBe(true);
        expect(sedol.valueOf()).toBe('0263494');
    });

    it('accepts a matching iterable object without changing it', () => {
        const value = 'B0WNLY7';
        const sedol = Object.freeze({
            length: 7,
            toString: () => value,
            [Symbol.iterator]: () => value[Symbol.iterator](),
        });
        expect(Reflect.apply(isValidSedol, undefined, [sedol])).toBe(true);
        expect(sedol.length).toBe(7);
        expect(String(sedol)).toBe(value);
        expect([...sedol].join('')).toBe(value);
    });

    it('returns consistent results across repeated calls', () => {
        for (let call = 0; call < 3; call++) {
            expect(isValidSedol('0263494')).toBe(true);
            expect(isValidSedol('B0WNLY7')).toBe(true);
            expect(isValidSedol('B0WNLY8')).toBe(false);
        }
    });

    it('exports a plain boolean validator from the package entry point', () => {
        expect(publicIsValidSedol).toBe(isValidSedol);
        expect(publicIsValidSedol('B0WNLY7')).toBe(true);
        expect(publicIsValidSedol('B0WNLY8')).toBe(false);
        expectTypeOf(publicIsValidSedol).toEqualTypeOf<(sedol: string) => boolean>();
    });
});
