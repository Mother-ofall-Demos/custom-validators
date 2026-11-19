import { describe, expect, it } from 'vitest';
import {
    shortYearFirstDateChecks,
    shortDayFirstDateChecks,
    fullYearFirstDateChecks,
    djiboutianNationalIdChecks,
    senegaleseNationalIdChecks,
    sintMaartenNationalIdChecks,
    saoTomeNationalIdChecks,
} from './national-id-date-checks.utility.ts';

describe.each([
    [shortYearFirstDateChecks, '00022901', '00023001'],
    [shortDayFirstDateChecks, '290200-123', '300200-123'],
    [fullYearFirstDateChecks, '20000229001', '19000229001'],
    [djiboutianNationalIdChecks, '101019012345', '131029012345'],
    [senegaleseNationalIdChecks, '10120000229000010', '10119000229000010'],
    [saoTomeNationalIdChecks, '19900000001', '00000000001'],
] as const)('%s', (check, valid, invalid) => {
    it('checks the encoded date independently of allocation digits', () => {
        expect(check(valid)).toBe(true);
        expect(check(invalid)).toBe(false);
    });
});

describe('djiboutianNationalIdChecks', () => {
    it('subtracts forty from foreign-resident days', () => {
        expect(djiboutianNationalIdChecks('141019012345')).toBe(true);
        expect(djiboutianNationalIdChecks('171029012345')).toBe(false);
    });
});

describe('sintMaartenNationalIdChecks', () => {
    it('distinguishes legacy short years from current full-year dates', () => {
        expect(sintMaartenNationalIdChecks('90010176')).toBe(true);
        expect(sintMaartenNationalIdChecks('199001017001')).toBe(true);
        expect(sintMaartenNationalIdChecks('90023176')).toBe(false);
        expect(sintMaartenNationalIdChecks('190002297001')).toBe(false);
    });
});
