import { describe, expect, it } from 'vitest';
import {
    brazilianNationalIdChecks,
    chileanNationalIdChecks,
    mexicanNationalIdChecks,
    ecuadorianNationalIdChecks,
    uruguayanNationalIdChecks,
} from './national-id-american-checks.utility.ts';

describe.each([
    [brazilianNationalIdChecks, '12345678909', '12345678900'],
    [chileanNationalIdChecks, '12.345.678-5', '12.345.678-6'],
    [mexicanNationalIdChecks, 'GODE561231HDFRRN00', 'GODE561231HDFRRN01'],
    [ecuadorianNationalIdChecks, '1710034065', '1710034066'],
    [uruguayanNationalIdChecks, '1.234.567-2', '1.234.567-3'],
] as const)('%s', (check, valid, invalid) => {
    it('accepts a calculated control and rejects an altered control', () => {
        expect(check(valid)).toBe(true);
        expect(check(invalid)).toBe(false);
    });
});

describe('brazilianNationalIdChecks', () => {
    it('rejects reserved repeated-digit CPFs even with matching mathematics', () => {
        for (let digit = 0; digit < 10; digit++)
            expect(brazilianNationalIdChecks(String(digit).repeat(11))).toBe(false);
        expect(brazilianNationalIdChecks('12345678919')).toBe(false);
    });
});

describe('chileanNationalIdChecks', () => {
    it('preserves leading zeros, accepts K and rejects zero placeholders', () => {
        expect(chileanNationalIdChecks('00000006-K')).toBe(true);
        expect(chileanNationalIdChecks('0-0')).toBe(false);
    });
});

describe('uruguayanNationalIdChecks', () => {
    it('restores an omitted zero for six-digit payloads and rejects zero placeholders', () => {
        expect(uruguayanNationalIdChecks('1234561')).toBe(true);
        expect(uruguayanNationalIdChecks('00000000')).toBe(false);
    });
});

describe('mexicanNationalIdChecks', () => {
    it('checks dates and the twenty-first-century homonym marker', () => {
        expect(mexicanNationalIdChecks('GODE560231HDFRRN00')).toBe(false);
        // Changing 0 to A at weight 2 increases the sum by twenty, leaving MOD 10 unchanged.
        expect(mexicanNationalIdChecks('GODE561231HDFRRNA0')).toBe(true);
    });
});
