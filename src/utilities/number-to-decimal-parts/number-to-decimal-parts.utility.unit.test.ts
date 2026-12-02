import { describe, expect, it } from 'vitest';
import { numberToDecimalParts } from './number-to-decimal-parts.utility.ts';

describe('numberToDecimalParts', () => {
    it.each([
        { value: 0, coefficient: 0n, exponent: 0 },
        { value: -0, coefficient: 0n, exponent: 0 },
        { value: 42, coefficient: 42n, exponent: 0 },
        { value: -42, coefficient: -42n, exponent: 0 },
        { value: 0.125, coefficient: 125n, exponent: -3 },
        { value: -1.25, coefficient: -125n, exponent: -2 },
        { value: 0.1 + 0.2, coefficient: 30000000000000004n, exponent: -17 },
        { value: 1e-6, coefficient: 1n, exponent: -6 },
        { value: 1e-7, coefficient: 1n, exponent: -7 },
        { value: -1.25e-7, coefficient: -125n, exponent: -9 },
        { value: 1e20, coefficient: 100000000000000000000n, exponent: 0 },
        { value: 1e21, coefficient: 1n, exponent: 21 },
        { value: -1.25e21, coefficient: -125n, exponent: 19 },
        { value: Number.MIN_VALUE, coefficient: 5n, exponent: -324 },
        { value: Number.MAX_VALUE, coefficient: 17976931348623157n, exponent: 292 },
        { value: Number.MAX_SAFE_INTEGER, coefficient: 9007199254740991n, exponent: 0 },
        { value: 1000000000000000100, coefficient: 1000000000000000100n, exponent: 0 },
    ])(
        'decomposes $value into $coefficient times ten to $exponent',
        ({ value, coefficient, exponent }) => {
            expect(numberToDecimalParts(value)).toEqual([coefficient, exponent]);
        }
    );

    it.each([NaN, Infinity, -Infinity])('throws for the non-finite number %s', (value) => {
        expect(() => numberToDecimalParts(value)).toThrow(SyntaxError);
    });
});
