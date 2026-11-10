import { describe, expect, expectTypeOf, it } from 'vitest';
import { convertLettersToNumbers } from './convert-letters-to-numbers.utility.ts';

describe('convertLettersToNumbers', () => {
    it.each([
        { name: 'empty input', input: '', expected: '' },
        { name: 'the first uppercase ASCII letter', input: 'A', expected: '10' },
        { name: 'the last uppercase ASCII letter', input: 'Z', expected: '35' },
        {
            name: 'the entire uppercase ASCII alphabet',
            input: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
            expected: '1011121314151617181920212223242526272829303132333435',
        },
        { name: 'repeated letters', input: 'AAZZ', expected: '10103535' },
        { name: 'digits and leading zeros', input: '0000123456789', expected: '0000123456789' },
        { name: 'mixed letters and digits', input: 'AZ001', expected: '1035001' },
        { name: 'a Dutch VAT payload', input: 'NL01B02', expected: '2321011102' },
        { name: 'an ISIN', input: 'US0378331005', expected: '30280378331005' },
        {
            name: 'lowercase letters',
            input: 'abcdefghijklmnopqrstuvwxyz',
            expected: 'abcdefghijklmnopqrstuvwxyz',
        },
        { name: 'mixed-case letters', input: 'aAzZ', expected: 'a10z35' },
        { name: 'characters immediately outside A–Z', input: '@AZ[', expected: '@1035[' },
        { name: 'punctuation', input: 'A-*#@/Z', expected: '10-*#@/35' },
        { name: 'whitespace and separators', input: ' A-\tZ\n', expected: ' 10-\t35\n' },
        {
            name: 'Unicode characters and lookalikes',
            input: 'ΑАＡéßſ𝔄😀A',
            expected: 'ΑАＡéßſ𝔄😀10',
        },
    ])('handles $name', ({ input, expected }) => {
        expect(convertLettersToNumbers(input)).toBe(expected);
    });

    it('preserves long strings and their leading zeros without integer conversion', () => {
        const input = '0'.repeat(100) + 'AZ'.repeat(1000);
        const expected = '0'.repeat(100) + '1035'.repeat(1000);
        expect(convertLettersToNumbers(input)).toBe(expected);
    });

    it.each([
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'a number', value: 123 },
        { name: 'a plain object', value: {} },
        { name: 'an array', value: ['A'] },
    ])('throws TypeError for $name supplied at runtime', ({ value }) => {
        expect(() => Reflect.apply(convertLettersToNumbers, undefined, [value])).toThrow(TypeError);
    });

    it('accepts a string and returns a string', () => {
        expectTypeOf(convertLettersToNumbers).toEqualTypeOf<(input: string) => string>();
    });
});
