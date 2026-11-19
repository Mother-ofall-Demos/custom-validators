import { describe, expect, it } from 'vitest';
import {
    isSpanishNationalId,
    isCroatianNationalId,
    isPolishNationalId,
    isSlovenianNationalId,
    isTurkishNationalId,
    jmbgNationalIdChecks,
} from './national-id-checks.utility.ts';

describe('national ID scheme checks', () => {
    it.each([
        [isSpanishNationalId, '12345678Z', '12345678A'],
        [isCroatianNationalId, '12345678903', '12345678904'],
        [isPolishNationalId, '02070803628', '02070803629'],
        [isSlovenianNationalId, '0101000500004', '0101000500007'],
        [isTurkishNationalId, '12345678950', '12345678951'],
    ] as const)('checks valid and invalid synthetic examples with %s', (check, valid, invalid) => {
        expect(check(valid)).toBe(true);
        expect(check(invalid)).toBe(false);
    });

    it('rejects malformed input in the standalone format-checking helpers', () => {
        expect(isSpanishNationalId('12345678!')).toBe(false);
        expect(isCroatianNationalId('123')).toBe(false);
        expect(isTurkishNationalId('123')).toBe(false);
        expect(isTurkishNationalId('02345678950')).toBe(false);
        expect(isPolishNationalId('123')).toBe(false);
        expect(isPolishNationalId('0207080362A')).toBe(false);
        expect(isPolishNationalId('00A70803628')).toBe(false);
        expect(isPolishNationalId('00993100000')).toBe(false);
        expect(isPolishNationalId('00A70803628')).toBe(false);
        expect(isSlovenianNationalId('123')).toBe(false);
        expect(isSlovenianNationalId('0101000490004')).toBe(false);
    });

    it('checks the common JMBG date and rejects an unrepresentable control', () => {
        expect(jmbgNationalIdChecks('0101000500004')).toBe(true);
        expect(jmbgNationalIdChecks('3102000500004')).toBe(false);
        expect(jmbgNationalIdChecks('0101000500080')).toBe(false);
    });
});
