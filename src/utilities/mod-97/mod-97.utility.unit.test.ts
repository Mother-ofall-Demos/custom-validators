import { describe, expect, it } from 'vitest';
import { mod97 } from './mod-97.utility.ts';

describe('mod97', () => {
    it.each([
        { name: 'zero', input: '0', expected: 0 },
        { name: 'a single nonzero digit', input: '9', expected: 9 },
        { name: 'two zero digits', input: '00', expected: 0 },
        { name: 'a leading zero in two digits', input: '01', expected: 1 },
        { name: 'two digits below the divisor', input: '42', expected: 42 },
        { name: 'the largest possible remainder', input: '96', expected: 96 },
        { name: 'the divisor without a following chunk', input: '97', expected: 0 },
        { name: 'one above the divisor without a following chunk', input: '98', expected: 1 },
        { name: 'the largest two-digit input', input: '99', expected: 2 },
        { name: 'a one-digit final chunk', input: '193', expected: 96 },
        { name: 'a multiple of the divisor', input: '194', expected: 0 },
        { name: 'one above a multiple of the divisor', input: '195', expected: 1 },
        { name: 'leading zeros before the divisor', input: '00097', expected: 0 },
        { name: 'zeros across several chunks', input: '00000000000000000000', expected: 0 },
        { name: 'a six-digit final chunk', input: '12345678', expected: 3 },
        { name: 'one full seven-digit chunk', input: '123456789', expected: 39 },
        { name: 'descending digits', input: '987654321', expected: 30 },
        { name: 'one full chunk and a partial chunk', input: '1234567890', expected: 2 },
        { name: 'two chunks with a partial final chunk', input: '123456789012345', expected: 12 },
        { name: 'two full seven-digit chunks', input: '1234567890123456', expected: 29 },
        { name: 'two full chunks and a partial chunk', input: '12345678901234567', expected: 6 },
        { name: 'a value above the safe integer range', input: '9007199254740993', expected: 33 },
        { name: 'an expanded IBAN checksum', input: '370400440532013000131489', expected: 1 },
    ])('calculates the remainder for $name', ({ input, expected }) => {
        expect(mod97(input)).toBe(expected);
    });

    it.each([
        { name: 'a very large integer', input: '12345678901234567890'.repeat(50) },
        { name: 'a very large integer containing only nines', input: '9'.repeat(1000) },
        { name: 'leading zeros across chunk boundaries', input: '0'.repeat(50) + '123456789' },
        { name: 'zero-filled chunks after a nonzero prefix', input: '12' + '0'.repeat(50) },
    ])('matches exact integer arithmetic for $name', ({ input }) => {
        expect(mod97(input)).toBe(Number(BigInt(input) % 97n));
    });

    it('returns NaN for an empty input', () => {
        expect(mod97('')).toBeNaN();
    });
});
