import { describe, expect, it } from 'vitest';
import {
    isValidDateParts,
    brazilianCnpjChecksum,
    bulgarianVatChecksum,
    czechVatChecksum,
    dutchVatChecksum,
    ecuadorianRucChecksum,
    frenchVatChecksum,
    irishVatChecksum,
    koreanBrnChecksum,
    lithuanianVatChecksum,
    newZealandIrdChecksum,
    russianInnChecksum,
    spanishVatChecksum,
    turkishVknChecksum,
} from './vat-checksums.utility.ts';

describe('national VAT checksum utilities', () => {
    it.each([
        [brazilianCnpjChecksum, '12ABC34501DE35', '12ABC34501DE36'],
        [bulgarianVatChecksum, '8032056031', '175074751'],
        [czechVatChecksum, '7103192745', '7103192746'],
        [dutchVatChecksum, '002455799B11', '123456789B90'],
        [ecuadorianRucChecksum, '1792060346001', '1763154690001'],
        [frenchVatChecksum, '40303265045', '40303265046'],
        [irishVatChecksum, '6433435OA', '6433435E'],
        [koreanBrnChecksum, '1168200276', '1168200277'],
        [lithuanianVatChecksum, '100001919017', '100001919018'],
        [newZealandIrdChecksum, '49091850', '136410133'],
        [russianInnChecksum, '123456789047', '1234567895'],
        [spanishVatChecksum, 'L1111111G', 'L1111111C'],
        [turkishVknChecksum, '4540536920', '4540536921'],
    ] as const)(
        'verifies %s with independent positive/negative vectors',
        (checksum, valid, invalid) => {
            expect(checksum(valid)).toBe(true);
            expect(checksum(invalid)).toBe(false);
        }
    );

    // Arithmetic-only boundary fixtures cross-checked against python-stdnum.
    // These are not assertions that a number was issued or registered.
    it('handles Czech zero complements and Lithuanian nine-digit fallback weights', () => {
        expect(czechVatChecksum('00000001')).toBe(true);
        expect(lithuanianVatChecksum('100000810')).toBe(true);
        expect(lithuanianVatChecksum('100000811')).toBe(false);
    });

    it('applies the 2026 New Zealand ceiling to independently computed check digits', () => {
        expect(newZealandIrdChecksum('150000009')).toBe(true);
        expect(newZealandIrdChecksum('199999990')).toBe(true);
        expect(newZealandIrdChecksum('150000001')).toBe(false);
    });

    it('requires the correct Spanish entity control character and retains optional forms', () => {
        expect(spanishVatChecksum('P1234567D')).toBe(true);
        expect(spanishVatChecksum('P12345674')).toBe(false);
        expect(spanishVatChecksum('C12345674')).toBe(true);
        expect(spanishVatChecksum('C1234567D')).toBe(true);
        expect(spanishVatChecksum('C1234567E')).toBe(false);
    });
});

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
