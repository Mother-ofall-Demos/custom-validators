import { describe, expect, it } from 'vitest';
import { verhoeffChecksum } from './verhoeff.utility.ts';

// Independent oracle: compute the dihedral group operation arithmetically,
// and compose the single permutation instead of using either production table.
function groupChecksum(value: string): number {
    const permutation = [1, 5, 7, 6, 2, 8, 3, 0, 9, 4];
    let residue = 0;
    for (const [index, character] of [...value].reverse().entries()) {
        let digit = Number(character);
        for (let count = 0; count < index % 8; count++) digit = permutation[digit] ?? 0;
        const reflected = Math.floor(residue / 5);
        const rotation = (residue % 5) + (reflected ? -1 : 1) * (digit % 5);
        residue = (((rotation % 5) + 5) % 5) + 5 * (reflected ^ Math.floor(digit / 5));
    }
    return residue;
}

describe('verhoeffChecksum', () => {
    it.each(['', '12a3', '１２３', '123\n', '12 3', '-123'])('returns NaN for %j', (value) => {
        expect(verhoeffChecksum(value)).toBeNaN();
    });
    it('matches established decimal examples', () => {
        expect(verhoeffChecksum('2363')).toBe(0);
        expect(verhoeffChecksum('2364')).toBe(1);
        expect(verhoeffChecksum('123451')).toBe(0);
        expect(verhoeffChecksum('0')).toBe(0);
    });
    it('agrees with a group-arithmetic oracle over multiple permutation cycles', () => {
        for (let number = 0; number < 200; number++) {
            const value = String(number).padStart(4, '0') + '98765432109876543210';
            expect(verhoeffChecksum(value)).toBe(groupChecksum(value));
        }
    });
    it('detects every single-digit substitution and adjacent unequal transposition', () => {
        const valid = '234567890124';
        expect(groupChecksum(valid)).toBe(0);
        for (let index = 0; index < valid.length; index++) {
            for (let replacement = 0; replacement < 10; replacement++) {
                if (String(replacement) === valid.charAt(index)) continue;
                expect(
                    verhoeffChecksum(valid.slice(0, index) + replacement + valid.slice(index + 1))
                ).not.toBe(0);
            }
            if (index + 1 < valid.length && valid.charAt(index) !== valid.charAt(index + 1)) {
                expect(
                    verhoeffChecksum(
                        valid.slice(0, index) +
                            valid.charAt(index + 1) +
                            valid.charAt(index) +
                            valid.slice(index + 2)
                    )
                ).not.toBe(0);
            }
        }
    });
});
