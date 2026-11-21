import { describe, expect, it } from 'vitest';
import {
    britishDriverLicenseChecks,
    ontarioDriverLicenseChecks,
} from './driver-license-checks.utility.ts';

describe('britishDriverLicenseChecks', () => {
    it.each([
        ['DVLA specimen with female month offset', 'MORGA657054SM9IJ'],
        ['male month code', 'MORGA607054SM9IJ'],
        ['one missing forename initial', 'MORGA607054S99IJ'],
        ['four surname padding characters', 'M9999607054SM9IJ'],
        ['three surname padding characters', 'MA999607054SM9IJ'],
        ['two surname padding characters', 'MAN99607054SM9IJ'],
        ['one surname padding character', 'MANN9607054SM9IJ'],
        ['possible leap day in short year 00', 'MORGA002290SM9IJ'],
        ['female possible leap day in short year 00', 'MORGA052290SM9IJ'],
        ['Gregorian leap day in short year 04', 'MORGA002294SM9IJ'],
        ['last day of year', 'MORGA912319SM9IJ'],
    ])('accepts %s', (_name, value) => {
        expect(britishDriverLicenseChecks(value)).toBe(true);
    });

    it.each([
        ['surname padding before a letter', 'MA9NA607054SM9IJ'],
        ['zero month', 'MORGA600054SM9IJ'],
        ['invalid ordinary month', 'MORGA613054SM9IJ'],
        ['invalid female month', 'MORGA663054SM9IJ'],
        ['reserved offset without a month', 'MORGA650054SM9IJ'],
        ['zero day', 'MORGA601004SM9IJ'],
        ['day 32', 'MORGA601324SM9IJ'],
        ['31 April', 'MORGA604314SM9IJ'],
        ['30 February', 'MORGA652304SM9IJ'],
        ['non-leap February 29', 'MORGA002291SM9IJ'],
    ])('rejects %s', (_name, value) => {
        expect(britishDriverLicenseChecks(value)).toBe(false);
    });

    it('documents unchecked format preconditions and propagated string-operation errors', () => {
        expect(britishDriverLicenseChecks('')).toBe(false);
        expect(() => Reflect.apply(britishDriverLicenseChecks, undefined, [null])).toThrow(
            TypeError
        );
    });
});

describe('ontarioDriverLicenseChecks', () => {
    it.each(['A12345678900101', 'A12345678900129', 'A12345678900131'])(
        'accepts a documented final day in %s',
        (value) => {
            expect(ontarioDriverLicenseChecks(value)).toBe(true);
        }
    );

    it.each(['A12345678900100', 'A12345678900132', 'A12345678900199'])(
        'rejects a final day outside 01–31 in %s',
        (value) => {
            expect(ontarioDriverLicenseChecks(value)).toBe(false);
        }
    );

    it('leaves other encoded fields to the caller and documents runtime exceptions', () => {
        expect(ontarioDriverLicenseChecks('A00000000000001')).toBe(true);
        expect(ontarioDriverLicenseChecks('')).toBe(false);
        expect(() => Reflect.apply(ontarioDriverLicenseChecks, undefined, [null])).toThrow(
            TypeError
        );
    });
});
