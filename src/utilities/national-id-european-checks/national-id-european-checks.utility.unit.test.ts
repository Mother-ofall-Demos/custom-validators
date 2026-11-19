import { describe, expect, it } from 'vitest';
import {
    finnishNationalIdChecks,
    swedishNationalIdChecks,
    danishNationalIdChecks,
    balticNationalIdChecks,
    bulgarianNationalIdChecks,
    dutchNationalIdChecks,
    romanianNationalIdChecks,
    norwegianNationalIdChecks,
    belgianNationalIdChecks,
    portugueseNationalIdChecks,
    birthNumberChecks,
    czechNationalIdChecks,
    icelandicNationalIdChecks,
    latvianNationalIdChecks,
    luxembourgNationalIdChecks,
    hungarianNationalIdChecks,
    greekNationalIdChecks,
    dutchIdentityChecks,
    swissNationalIdChecks,
    caribbeanNetherlandsNationalIdChecks,
    portugueseCivilNumberChecks,
} from './national-id-european-checks.utility.ts';

// Exact BigInt arithmetic is independent of the chunked/shared production utilities.
function control(
    payload: string,
    weights: readonly number[],
    map: (remainder: number) => number = (remainder) => remainder
): string {
    const sum = [...payload].reduce(
        (total, digit, index) => total + BigInt(digit) * BigInt(weights[index] ?? 0),
        0n
    );
    return payload + map(Number(sum % 11n));
}

function hetu(date: string, marker: string, serial: string = '002'): string {
    return (
        date +
        marker +
        serial +
        '0123456789ABCDEFHJKLMNPRSTUVWXY'.charAt(Number(BigInt(date + serial) % 31n))
    );
}

describe.each([
    [finnishNationalIdChecks, '131052-308T', '131052-308A'],
    [swedishNationalIdChecks, '701063-2391', '701063-2392'],
    [danishNationalIdChecks, '010190-1234', '310290-1234'],
    [balticNationalIdChecks, '37605030299', '37605030290'],
    [bulgarianNationalIdChecks, '7523169263', '7523169264'],
    [dutchNationalIdChecks, '123456782', '123456783'],
    [romanianNationalIdChecks, '1800101221144', '1800101221145'],
    [norwegianNationalIdChecks, '01010101006', '01010101007'],
    [belgianNationalIdChecks, '42012205181', '42012205182'],
    [portugueseNationalIdChecks, '00000000 0 ZZ4', '00000000 0 ZZ5'],
    [birthNumberChecks, '7103192745', '7103192746'],
    [czechNationalIdChecks, '710319/2745', '710319/2746'],
    [icelandicNationalIdChecks, '010190-1269', '010190-1279'],
    [latvianNationalIdChecks, '321234-56789', '310290-10000'],
    [luxembourgNationalIdChecks, '2000010100046', '2000010100047'],
    [hungarianNationalIdChecks, '19001010018', '19001010019'],
] as const)('%s', (check, valid, invalid) => {
    it('accepts the documented profile and rejects an altered date/control', () => {
        expect(check(valid)).toBe(true);
        expect(check(invalid)).toBe(false);
    });
});

describe('finnishNationalIdChecks', () => {
    it('supports the old and 2023 century markers and the individual-number boundaries', () => {
        for (const marker of ['+', '-', 'Y', 'X', 'W', 'V', 'U', 'A', 'B', 'C', 'D', 'E', 'F']) {
            expect(finnishNationalIdChecks(hetu('010100', marker))).toBe(true);
        }
        expect(finnishNationalIdChecks(hetu('010100', '-', '001'))).toBe(false);
        expect(finnishNationalIdChecks(hetu('010100', '-', '899'))).toBe(true);
        expect(finnishNationalIdChecks(hetu('010100', '-', '900'))).toBe(false);
        expect(finnishNationalIdChecks(hetu('290200', 'A'))).toBe(true);
        expect(finnishNationalIdChecks(hetu('290200', '+'))).toBe(false);
        expect(finnishNationalIdChecks(hetu('290200', '-'))).toBe(false);
    });
});

describe('swedishNationalIdChecks', () => {
    it('uses full years when supplied, and supports short signs and coordination days', () => {
        expect(swedishNationalIdChecks('19701063-2391')).toBe(true);
        expect(swedishNationalIdChecks('701063+2391')).toBe(true);
        expect(swedishNationalIdChecks('900160-1234')).toBe(false);
        expect(swedishNationalIdChecks('19000229-1234')).toBe(false);
        expect(swedishNationalIdChecks('901231-1234')).toBe(false);
    });
});

describe('danishNationalIdChecks', () => {
    it.each([
        '010100-1234',
        '010136-4234',
        '010137-4234',
        '010136-9234',
        '010157-5234',
        '010158-5234',
    ])('supports the century encoding for %s', (value) => {
        expect(danishNationalIdChecks(value)).toBe(true);
    });
    it('does not impose the historical MOD 11 rule and distinguishes leap centuries', () => {
        expect(danishNationalIdChecks('290200-4234')).toBe(true);
        expect(danishNationalIdChecks('290200-1234')).toBe(false);
    });
});

describe('balticNationalIdChecks', () => {
    it('validates dates before applying both MOD 11 weight passes', () => {
        expect(balticNationalIdChecks('50001010040')).toBe(true);
        expect(balticNationalIdChecks('50002310040')).toBe(false);
        expect(balticNationalIdChecks('10002290000')).toBe(false);
        expect(balticNationalIdChecks('30002290000')).toBe(false);
    });
});

describe('bulgarianNationalIdChecks', () => {
    it('decodes all century ranges and rejects invalid dates', () => {
        const weights = [2, 4, 8, 5, 10, 9, 7, 3, 6];
        for (const payload of ['000101001', '002101001', '004229001']) {
            expect(bulgarianNationalIdChecks(control(payload, weights, (r) => r % 10))).toBe(true);
        }
        expect(bulgarianNationalIdChecks(control('000229001', weights, (r) => r % 10))).toBe(false);
        expect(bulgarianNationalIdChecks(control('002229001', weights, (r) => r % 10))).toBe(false);
    });
});

describe('dutchNationalIdChecks', () => {
    it('restores a leading zero for short forms and rejects zero placeholders', () => {
        expect(dutchNationalIdChecks('12345672')).toBe(true);
        expect(dutchNationalIdChecks('012345672')).toBe(true);
        expect(dutchNationalIdChecks('000000000')).toBe(false);
    });
});

describe('romanianNationalIdChecks', () => {
    it('checks all centuries, county boundaries including 70, and nonzero serials', () => {
        const weights = [2, 7, 9, 1, 4, 6, 3, 5, 8, 2, 7, 9];
        const map = (r: number) => (r === 10 ? 1 : r);
        for (const payload of ['180010101001', '380010151001', '500022952001', '500022970001']) {
            expect(romanianNationalIdChecks(control(payload, weights, map)), payload).toBe(true);
        }
        for (const payload of [
            '100022901001',
            '500023101001',
            '180010100001',
            '180010147001',
            '180010153001',
            '180010199001',
            '180010101000',
        ]) {
            expect(romanianNationalIdChecks(control(payload, weights, map)), payload).toBe(false);
        }
        // Iterate serials to cover the statutory remainder-ten mapping independently.
        for (let serial = 1; serial <= 12; serial++) {
            expect(
                romanianNationalIdChecks(
                    control('180010170' + String(serial).padStart(3, '0'), weights, map)
                )
            ).toBe(true);
        }
    });
});

describe('norwegianNationalIdChecks', () => {
    it('supports each valid century allocation and D-number day offsets', () => {
        const first = [3, 7, 6, 1, 8, 9, 4, 5, 2];
        const second = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
        for (const prefix of ['010140900', '010154500', '010100500', '410101010']) {
            // A control ten is not representable: find a nearby valid individual number.
            let checked = 0;
            for (let offset = 0; offset < 5; offset++) {
                const payload = String(BigInt(prefix) + BigInt(offset)).padStart(9, '0');
                const one = control(payload, first, (r) => (11 - r) % 11);
                const two = control(one, second, (r) => (11 - r) % 11);
                if (one.length !== 10 || two.length !== 11) continue;
                expect(norwegianNationalIdChecks(two), two).toBe(true);
                checked++;
            }
            expect(checked).toBeGreaterThan(0);
        }
        expect(norwegianNationalIdChecks('01014075000')).toBe(false);
        expect(norwegianNationalIdChecks('31020101000')).toBe(false);
        expect(norwegianNationalIdChecks('01010101016')).toBe(false);
    });
});

describe('belgianNationalIdChecks', () => {
    it('handles both centuries, serial boundaries, and invalid controls/dates', () => {
        for (const [payload, prefix] of [
            ['000229001', '2'],
            ['420122998', ''],
            ['420122001', ''],
        ] as const) {
            const digits =
                payload + String(97n - (BigInt(prefix + payload) % 97n)).padStart(2, '0');
            expect(belgianNationalIdChecks(digits)).toBe(true);
        }
        expect(belgianNationalIdChecks('42012200000')).toBe(false);
        expect(belgianNationalIdChecks('42012299900')).toBe(false);
        expect(belgianNationalIdChecks('42012205100')).toBe(false);
        const invalidDate = '000229001';
        expect(
            belgianNationalIdChecks(
                invalidDate + String(97n - (BigInt(invalidDate) % 97n)).padStart(2, '0')
            )
        ).toBe(false);
    });
});

describe('portugueseNationalIdChecks', () => {
    it('applies one subtraction after doubling letters or digits', () => {
        // Official ZZ4 example would fail generalized base-36 Luhn.
        expect(portugueseNationalIdChecks('000000000ZZ4')).toBe(true);
        expect(portugueseNationalIdChecks('600000001005')).toBe(true);
        expect(portugueseNationalIdChecks('600000001006')).toBe(false);
        expect(portugueseNationalIdChecks('000000001AA7')).toBe(false);
    });
});

describe('birthNumberChecks', () => {
    it('supports legacy centuries, female months, and nonzero legacy serials', () => {
        for (const value of ['530101/001', '540101001', '535101001', '005101001'])
            expect(birthNumberChecks(value)).toBe(true);
        expect(birthNumberChecks('530101000')).toBe(false);
        expect(birthNumberChecks('530231001')).toBe(false);
    });
    it('permits Czech overflow months only from 2004, including the female offset', () => {
        for (const prefix of ['042101', '047101']) {
            const payload = prefix + '001';
            const padded = (BigInt(payload) * 10n + ((11n - ((BigInt(payload) * 10n) % 11n)) % 11n))
                .toString()
                .padStart(10, '0');
            expect(birthNumberChecks(padded, true)).toBe(true);
            expect(birthNumberChecks(padded)).toBe(false);
        }
        expect(birthNumberChecks('0321010010', true)).toBe(false);
    });
    it('only accepts the zero-control remainder-ten exception before 1986', () => {
        // Enumerate fixed-year synthetic serials using exact integer division.
        for (const year of ['85', '86']) {
            const payload = Array.from(
                { length: 1000 },
                (_, serial) => year + '0101' + String(serial).padStart(3, '0')
            ).find((digits) => BigInt(digits) % 11n === 10n);
            expect(payload).toBeDefined();
            expect(birthNumberChecks(payload + '0')).toBe(year === '85');
            expect(birthNumberChecks(payload + '1')).toBe(false);
        }
    });
});

describe('icelandicNationalIdChecks', () => {
    it('checks the century-specific date and MOD 11 control', () => {
        expect(icelandicNationalIdChecks('0101002080')).toBe(true);
        expect(icelandicNationalIdChecks('2902000000')).toBe(false);
        expect(icelandicNationalIdChecks('2902000008')).toBe(false);
        expect(icelandicNationalIdChecks('3102901239')).toBe(false);
    });
});

describe('latvianNationalIdChecks', () => {
    it('preserves legacy date/century semantics while modern codes have no date', () => {
        expect(latvianNationalIdChecks('01019010000')).toBe(true);
        expect(latvianNationalIdChecks('29020020000')).toBe(true);
        expect(latvianNationalIdChecks('29020000000')).toBe(false);
        expect(latvianNationalIdChecks('32999999999')).toBe(true);
    });
});

describe('luxembourgNationalIdChecks', () => {
    it('checks both controls independently and rejects an invalid date', () => {
        expect(luxembourgNationalIdChecks('2000010100056')).toBe(false);
        expect(luxembourgNationalIdChecks('2000010100047')).toBe(false);
        expect(luxembourgNationalIdChecks('1900022900046')).toBe(false);
    });
});

describe('hungarianNationalIdChecks', () => {
    it('supports both statutory weight directions and historical foreigner prefixes', () => {
        for (const payload of [
            '1900101001',
            '3900101001',
            '5900101001',
            '6900101001',
            '7900101001',
        ]) {
            const number = control(payload, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
            if (number.length === 11) expect(hungarianNationalIdChecks(number)).toBe(true);
        }
        for (const payload of ['1970101001', '3000229001', '4000101001']) {
            const number = control(payload, [10, 9, 8, 7, 6, 5, 4, 3, 2, 1]);
            if (number.length === 11) expect(hungarianNationalIdChecks(number)).toBe(true);
        }
        expect(hungarianNationalIdChecks('59901010010')).toBe(false);
        expect(hungarianNationalIdChecks('10002310010')).toBe(false);
        expect(hungarianNationalIdChecks('30002310010')).toBe(false);
    });
});

describe('greekNationalIdChecks', () => {
    it('distinguishes card serials from Personal Numbers and their embedded AFM', () => {
        expect(greekNationalIdChecks('ΑΒ123456')).toBe(true);
        expect(greekNationalIdChecks('A12345678')).toBe(true);
        expect(greekNationalIdChecks('ΑΒ1094259216')).toBe(true);
        expect(greekNationalIdChecks('ΑΒ1094259217')).toBe(false);
        expect(greekNationalIdChecks('ΑΒ1000000000')).toBe(false);
    });
});

describe('dutchIdentityChecks', () => {
    it('checks BSNs while document serials have format-only validation', () => {
        expect(dutchIdentityChecks('ID1234567')).toBe(true);
        expect(dutchIdentityChecks('123456782')).toBe(true);
        expect(dutchIdentityChecks('123456783')).toBe(false);
    });
});

describe('swissNationalIdChecks', () => {
    it('checks the optional document-field control, including the zero-valued filler', () => {
        expect(swissNationalIdChecks('X1234567')).toBe(true);
        expect(swissNationalIdChecks('X1234567<7')).toBe(true);
        expect(swissNationalIdChecks('X1234567<8')).toBe(false);
        expect(swissNationalIdChecks('1234567897')).toBe(true);
        expect(swissNationalIdChecks('1234567898')).toBe(false);
    });
});

describe('caribbeanNetherlandsNationalIdChecks', () => {
    it('uses the date for legacy numbers and the eleven-test for BSNs', () => {
        expect(caribbeanNetherlandsNationalIdChecks('90010160')).toBe(true);
        expect(caribbeanNetherlandsNationalIdChecks('90023160')).toBe(false);
        expect(caribbeanNetherlandsNationalIdChecks('123456782')).toBe(true);
        expect(caribbeanNetherlandsNationalIdChecks('123456783')).toBe(false);
    });
});

describe('portugueseCivilNumberChecks', () => {
    it('maps remainders zero/one to zero and validates the remaining controls', () => {
        expect(portugueseCivilNumberChecks('123456789')).toBe(true);
        expect(portugueseCivilNumberChecks('123456780')).toBe(false);
        expect(portugueseCivilNumberChecks('000000060')).toBe(true);
        expect(portugueseCivilNumberChecks('000000000')).toBe(true);
        expect(portugueseNationalIdChecks('123456789')).toBe(true);
        expect(portugueseNationalIdChecks('123456780')).toBe(false);
    });
});
