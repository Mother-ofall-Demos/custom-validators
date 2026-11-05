import { describe, expect, it } from 'vitest';
import { luhnCheckDigit, luhnChecksum } from './luhn.utility.ts';

describe('luhnChecksum and luhnCheckDigit', () => {
    it.each(['79927398713', '4111111111111111', '0000', '039337423'])('verifies %s', (input) => {
        expect(luhnChecksum(input)).toBe(0);
        expect(luhnCheckDigit(input.slice(0, -1))).toBe(input.slice(-1));
    });
    it('rejects incorrect check digits', () => {
        expect(luhnChecksum('79927398714')).toBe(1);
        expect(luhnCheckDigit('7992739871')).toBe('3');
    });
    it('calculates and verifies GSTIN MOD 36', () => {
        const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        expect(luhnCheckDigit('27AAPFU0939F1Z', alphabet)).toBe('V');
        expect(luhnChecksum('27AAPFU0939F1ZV', alphabet)).toBe(0);
        expect(luhnChecksum('27AAPFU0939F1ZW', alphabet)).toBe(1);
    });
    it.each([
        ['', '0123456789'],
        ['a', '0123456789'],
        ['1\n', '0123456789'],
        ['1', '0'],
        ['1', '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ0'],
        ['1', '001'],
        ['1', '0a'],
        ['1', ''],
    ])('rejects invalid inputs and alphabets (%s, %s)', (input, alphabet) => {
        expect(luhnChecksum(input, alphabet)).toBeNaN();
        expect(luhnCheckDigit(input, alphabet)).toBe('');
    });
});
