import { describe, expect, it } from 'vitest';
import { weightedModulus } from './weighted-modulus.utility.ts';

describe('weightedModulus', () => {
    it.each([5, 9, 10, 11, 23, 31, 37, 89, 97])('matches exact arithmetic modulo %i', (modulus) => {
        const input = '012345678909876543210'.repeat(20);
        const weights = Array.from(input, (_, index) => (index % 2 === 0 ? 7 : -3));
        const sum = Array.from(input).reduce(
            (total, digit, index) => total + BigInt(digit) * BigInt(weights[index] ?? 0),
            0n
        );
        const expected = Number(((sum % BigInt(modulus)) + BigInt(modulus)) % BigInt(modulus));
        expect(weightedModulus(input, weights, modulus)).toBe(expected);
    });

    it('supports alphabet mappings, different weights, and decimal digit sums', () => {
        expect(
            weightedModulus('A1', [2, 1], 31, { alphabet: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ' })
        ).toBe(21);
        expect(weightedModulus('123', [3, 2, 1], 11)).toBe(10);
        expect(weightedModulus('123', [1, 2, 3], 11)).toBe(3);
        expect(weightedModulus('99', [4, 2], 10, { digitSum: true })).toBe(8);
        expect(weightedModulus('00', [4, 2], 10, { digitSum: true })).toBe(0);
    });

    it.each([
        ['', [], 11, {}],
        ['1', [], 11, {}],
        ['1', [1], 1, {}],
        ['1', [1], 98, {}],
        ['1', [1], 2.5, {}],
        ['1', [1], NaN, {}],
        ['1', [1], 11, { alphabet: '001' }],
        ['A', [1], 11, {}],
        ['1', [undefined], 11, {}],
        ['1', [Infinity], 11, {}],
        ['1', [1.5], 11, {}],
        ['9', [Number.MAX_SAFE_INTEGER], 11, {}],
        ['1', [-1], 11, { digitSum: true }],
        ['１', [1], 11, {}],
        ['\n', [1], 11, {}],
    ] as const)(
        'returns NaN for malformed data or parameters (%s)',
        (input, weights, modulus, options) => {
            expect(
                weightedModulus(input, weights as readonly number[], modulus, options)
            ).toBeNaN();
        }
    );
});
