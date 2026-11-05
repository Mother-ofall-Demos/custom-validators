import { describe, expect, it } from 'vitest';
import { substitutionMod26 } from './substitution-mod-26.utility.ts';

describe('substitutionMod26', () => {
    const table = [1, 0, 5, 7, 9, 13, 15, 17, 19, 21];
    it('checks the Cyprus example and uses supplied position-dependent substitutions', () => {
        expect(substitutionMod26('10259033', table)).toBe('P');
        expect(substitutionMod26('00000000', table)).toBe('E');
        expect(substitutionMod26('12345678', Array<number>(10).fill(0))).toBe('U');
        expect(table).toEqual([1, 0, 5, 7, 9, 13, 15, 17, 19, 21]);
    });
    it.each([
        ['', table],
        ['a', table],
        ['1\n', table],
        ['１', table],
        ['1', []],
        ['1', Array<number>(10).fill(-1)],
        ['1', Array<number>(10).fill(Infinity)],
        ['0', Array<number>(10)],
    ] as const)('rejects malformed inputs (%j)', (input, substitutions) => {
        expect(substitutionMod26(input, substitutions)).toBe('');
    });
});
