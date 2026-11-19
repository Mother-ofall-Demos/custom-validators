import { describe, expect, it } from 'vitest';
import {
    indianNationalIdChecks,
    chineseNationalIdChecks,
    japaneseNationalIdChecks,
    taiwaneseNationalIdChecks,
    indonesianNationalIdChecks,
    malaysianNationalIdChecks,
    thaiNationalIdChecks,
    singaporeanNationalIdChecks,
    israeliNationalIdChecks,
    emiratesNationalIdChecks,
    kazakhstaniNationalIdChecks,
    uzbekistaniNationalIdChecks,
    hongKongNationalIdChecks,
    saudiNationalIdChecks,
    sriLankanNationalIdChecks,
    koreanNationalIdChecks,
} from './national-id-asian-checks.utility.ts';

describe.each([
    [indianNationalIdChecks, '234567890124', '234567890125'],
    [chineseNationalIdChecks, '11010519491231002X', '110105194912310021'],
    [japaneseNationalIdChecks, '123456789018', '123456789019'],
    [taiwaneseNationalIdChecks, 'A123456789', 'A123456780'],
    [indonesianNationalIdChecks, '3173010101900001', '3173013102900001'],
    [malaysianNationalIdChecks, '900101011234', '900231011234'],
    [thaiNationalIdChecks, '1-1037-00012-34-6', '1-1037-00012-34-7'],
    [singaporeanNationalIdChecks, 'S1234567D', 'S1234567A'],
    [israeliNationalIdChecks, '123456782', '123456783'],
    [emiratesNationalIdChecks, '784-2005-1234567-7', '784-2005-1234567-8'],
    [kazakhstaniNationalIdChecks, '123456789013', '123456789012'],
    [uzbekistaniNationalIdChecks, '30101901234569', '30101901234560'],
    [hongKongNationalIdChecks, 'A123456(3)', 'A123456(4)'],
    [saudiNationalIdChecks, '1000000008', '1000000009'],
] as const)('%s', (check, valid, invalid) => {
    it('checks a valid synthetic or published example and an altered date/control', () => {
        expect(check(valid)).toBe(true);
        expect(check(invalid)).toBe(false);
    });
});

describe('chineseNationalIdChecks', () => {
    it('handles legacy dates, Gregorian leap years and checksum X', () => {
        expect(chineseNationalIdChecks('110105491231002')).toBe(true);
        expect(chineseNationalIdChecks('110105490231002')).toBe(false);
        expect(chineseNationalIdChecks('11010519000229002X')).toBe(false);
    });
});

describe('japaneseNationalIdChecks', () => {
    it('uses zero when MOD 11 has remainder zero or one', () => {
        expect(japaneseNationalIdChecks('000000000000')).toBe(true);
        // The final payload digit contributes 12, hence remainder one.
        expect(japaneseNationalIdChecks('000000000060')).toBe(true);
    });
});

describe('indonesianNationalIdChecks', () => {
    it('subtracts forty from female birth days', () => {
        expect(indonesianNationalIdChecks('3173014101900001')).toBe(true);
        expect(indonesianNationalIdChecks('3173017102900001')).toBe(false);
    });
});

describe('singaporeanNationalIdChecks', () => {
    it('applies the T-prefix offset', () => {
        expect(singaporeanNationalIdChecks('T1234567J')).toBe(true);
        expect(singaporeanNationalIdChecks('T1234567D')).toBe(false);
    });
    it('keeps FIN format validation separate from NRIC control mapping', () => {
        expect(singaporeanNationalIdChecks('F1234567A')).toBe(true);
        expect(singaporeanNationalIdChecks('G1234567A')).toBe(true);
        expect(singaporeanNationalIdChecks('M1234567B')).toBe(true);
    });
});

describe('israeliNationalIdChecks', () => {
    it('pads omitted leading zeros and rejects a zero placeholder', () => {
        expect(israeliNationalIdChecks('18')).toBe(true);
        expect(israeliNationalIdChecks('000000018')).toBe(true);
        expect(israeliNationalIdChecks('0')).toBe(false);
    });
});

describe('kazakhstaniNationalIdChecks', () => {
    it('supports ordinary and second-pass controls without inferring a date', () => {
        expect(kazakhstaniNationalIdChecks('300000000003')).toBe(true);
        expect(kazakhstaniNationalIdChecks('300000000402')).toBe(true);
    });
});

describe('uzbekistaniNationalIdChecks', () => {
    it('rejects an impossible date before considering the checksum', () => {
        expect(uzbekistaniNationalIdChecks('33102901234569')).toBe(false);
    });
});

describe('hongKongNationalIdChecks', () => {
    it('distinguishes one/two-letter prefixes and optional processing controls', () => {
        expect(hongKongNationalIdChecks('A123456')).toBe(true);
        expect(hongKongNationalIdChecks('AB123456')).toBe(true);
        expect(hongKongNationalIdChecks('AB123456(9)')).toBe(true);
        expect(hongKongNationalIdChecks('AB1234569')).toBe(true);
        expect(hongKongNationalIdChecks('AB123456(0)')).toBe(false);
        expect(hongKongNationalIdChecks('A000000(A)')).toBe(false);
    });
});

describe('sriLankanNationalIdChecks', () => {
    it('checks full or possible years, leap ordinal days, and the female offset', () => {
        for (const value of [
            '855420159V',
            '200036600000',
            '200086600000',
            '003660000V',
            '008660000x',
        ]) {
            expect(sriLankanNationalIdChecks(value), value).toBe(true);
        }
        for (const value of [
            '190036600000',
            '200050000000',
            '200000000000',
            '000000100000',
            '009990000V',
        ]) {
            expect(sriLankanNationalIdChecks(value), value).toBe(false);
        }
    });
});

describe('koreanNationalIdChecks', () => {
    it('checks encoded dates without imposing a checksum on randomized tails', () => {
        expect(koreanNationalIdChecks('900101-1234567')).toBe(true);
        expect(koreanNationalIdChecks('000229-3000000')).toBe(true);
        expect(koreanNationalIdChecks('000229-1000000')).toBe(false);
        expect(koreanNationalIdChecks('900231-1234567')).toBe(false);
    });
});
