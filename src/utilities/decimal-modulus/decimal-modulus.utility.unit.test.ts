import { describe, expect, it } from 'vitest';
import { decimalModulus } from './decimal-modulus.utility.ts';

describe('decimalModulus', () => {
    it.each([11, 23, 89, 97])('matches BigInt modulo %i', (modulus) => {
        for (const input of [
            '0',
            '00022',
            '123456',
            '9'.repeat(1000),
            '00000012345678901234567890',
        ]) {
            expect(decimalModulus(input, modulus)).toBe(Number(BigInt(input) % BigInt(modulus)));
        }
    });
    it.each([
        ['', 11],
        ['123x', 11],
        [' 22', 11],
        ['22\n', 11],
        ['１', 11],
        ['1', 1],
        ['1', 98],
        ['1', 2.5],
        ['1', NaN],
    ] as const)('returns NaN for invalid %s / %s', (input, modulus) => {
        expect(decimalModulus(input, modulus)).toBeNaN();
    });
});
