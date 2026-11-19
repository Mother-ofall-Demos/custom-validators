import { describe, expect, it } from 'vitest';
import { isValidDateParts } from './is-valid-date-parts.utility.ts';

describe('isValidDateParts', () => {
    it.each([
        [2000, 2, 29, true],
        [1900, 2, 29, false],
        [2004, 2, 29, true],
        [2001, 2, 29, false],
        [2020, 4, 31, false],
        [2020, 13, 1, false],
        [2020, 1, 0, false],
        [0, 1, 1, false],
        [99, 1, 1, true],
        [NaN, 1, 1, false],
    ] as const)('checks date %s-%s-%s', (year, month, day, expected) => {
        expect(isValidDateParts(year, month, day)).toBe(expected);
    });
});
