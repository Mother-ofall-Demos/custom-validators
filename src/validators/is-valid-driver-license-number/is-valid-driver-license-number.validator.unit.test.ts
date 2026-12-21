import { describe, expect, expectTypeOf, it } from 'vitest';
import driverLicenseCases from '../../../test/driver-license-reference-cases.json' with { type: 'json' };
import { DRIVER_LICENSE_RULES } from '../../enums/driver-license-rules.enum.ts';
import type { DriverLicenseJurisdiction } from '../../enums/driver-license-rules.enum.ts';
import {
    isValidDriverLicenseNumber as publicValidator,
    type DriverLicenseJurisdiction as PublicJurisdiction,
} from '../../../index.ts';
import { isValidDriverLicenseNumber } from './is-valid-driver-license-number.validator.ts';

describe('isValidDriverLicenseNumber', () => {
    it.each(Object.entries(driverLicenseCases))(
        'accepts the documented %s reference shapes',
        (jurisdiction, examples) => {
            expect(examples.length).toBeGreaterThan(0);
            for (const value of examples) {
                expect(isValidDriverLicenseNumber(value, jurisdiction), value).toBe(true);
            }
        }
    );

    it.each(Object.entries(driverLicenseCases))(
        'rejects whitespace, excessive length and unsupported characters for %s',
        (jurisdiction, examples) => {
            for (const value of examples) {
                for (const invalid of [
                    '',
                    '0'.repeat(128),
                    value.repeat(128),

                    value + '\u200b',
                    '１' + value.slice(1),
                    '١' + value.slice(1),
                    'Ａ' + value.slice(1),
                    value.slice(0, -1) + '!',
                    value.slice(0, -1) + '😀',
                ]) {
                    expect(
                        isValidDriverLicenseNumber(invalid, jurisdiction),
                        `${jurisdiction}: ${JSON.stringify(invalid)}`
                    ).toBe(false);
                }
                if (/[A-Z]/.test(value)) {
                    expect(isValidDriverLicenseNumber(value.toLowerCase(), jurisdiction)).toBe(
                        false
                    );
                }
            }
        }
    );

    it.each([
        ['US-CA', '12345678', 'California requires its initial letter'],
        ['US-CA', 'AA123456', 'California permits only one initial letter'],
        ['US-TX', 'A1234567', 'Texas has a different layout from California'],
        ['US-HI', 'A12345678', 'Hawaii requires H'],
        ['US-LA', '112345678', 'the reference Louisiana layout starts with zero'],
        ['US-KS', 'A12345678', 'Kansas restricts its alphabetic prefix to K'],
        ['US-MA', 'A12345678', 'Massachusetts restricts its alphabetic prefix'],
        ['US-MD', 'MA12345678901', 'the new Maryland prefix is MD'],
        ['US-WA', 'ABC123456789', 'Washington requires WDL for the current scheme'],
        ['US-WA', 'WDLABC123*AB', 'modern Washington numbers exclude legacy padding'],
        ['US-WV', 'ABC1234', 'West Virginia reference forms have one or two letters'],
        ['US-VT', '1234567B', 'Vermont reference suffix is A'],
        ['US-AL', '123456', 'Alabama requires seven or eight digits'],
        ['US-AL', '123456789', 'Alabama requires seven or eight digits'],
        ['US-NY', '123-456-789', 'New York requires an unseparated number'],
        ['CA-BC', '012345679', 'the ICBC client check digit is a separate field'],
        ['CA-MB', '*BCDEFA120BC3', 'the first Manitoba position cannot be padding'],
        ['CA-MB', 'ABCDE*A120BC3', 'the sixth Manitoba position is a letter'],
        ['CA-NS', '*BCDE123456789', 'the first Nova Scotia position cannot be padding'],
        ['CA-ON', 'A12345678900100', 'Ontario day zero is invalid'],
        ['CA-ON', 'A12345678900132', 'Ontario day 32 is invalid'],
        ['CA-ON', 'A1234-56789-00101', 'only the unseparated Ontario form is implemented'],
        ['AU-WA', '12345678', 'WA is not the Queensland layout'],
        ['AU-QLD', '1234567', 'Queensland requires eight or nine digits'],
        ['AU-NSW', 'A12345678', 'NSW differs from other states'],
        ['AU-SA', 'A123456', 'South Australia has six characters'],
        ['GB', '12345678', 'Northern Ireland has its own explicit profile'],
        ['GB-NIR', 'MORGA657054SM9IJ', 'DVA numbers differ from DVLA numbers'],
        ['GB', 'MA9NA607054SM9IJ', 'surname padding must be trailing'],
        ['GB', '99999607054SM9IJ', 'surname padding does not replace the entire name'],
        ['GB', 'MORGA652304SM9IJ', 'the encoded date is impossible'],
        ['GB', 'MORGA002291SM9IJ', 'a non-leap year cannot encode February 29'],
        ['GB', 'MORGA657054SM9IJ01', 'the card issue number is a separate field'],
        ['GB', 'MORGA 657054 SM 9IJ', 'spaces between DVLA fields are not removed'],
        ['EE', 'AB123456', 'the documented Estonian prefix is ET'],
        ['DE', 'BA72RRE2I55', 'German positions two and three are numeric'],
        ['DE', 'B072RRE2IA5', 'the German control position is numeric'],
        ['ES', '12345678A', 'DNI control letter is incorrect'],
        ['ES', 'X1234567A', 'NIE control letter is incorrect'],
        ['ES', 'K1234567L', 'a tax-only identifier is not a driving entitlement number'],
        ['IE', '123456ABCD', 'the implemented Irish profile is the NDLS driver number'],
        ['NZ', 'AB123456789', 'NZTA version number is a separate field'],
        ['JP', '12345678901', 'Japan requires twelve digits'],
        ['KR', '27-12-123456-78', 'region 27 is outside the documented Korean list'],
        ['KR', '29-12-123456-78', 'region 29 is outside the documented Korean list'],
        ['KR', '11--12-123456-78', 'Korean hyphens are positional'],
        ['PL', '12345121234', 'Polish slashes are required'],
        ['PT', 'AB1234566', 'Portuguese separators are required by this profile'],
        ['IT', 'AB/1234567/C', 'Italian separator alternatives do not include slashes'],
        ['MT', 'A B123456', 'Maltese spaces are positional'],
    ])('rejects %s value %s: %s', (jurisdiction, value) => {
        expect(isValidDriverLicenseNumber(value, jurisdiction)).toBe(false);
    });

    it('preserves leading zeros and performs no coercion or caller-input mutation', () => {
        const value = '01234567';
        expect(isValidDriverLicenseNumber(value, 'CA-BC')).toBe(true);
        expect(value).toBe('01234567');
        expect(isValidDriverLicenseNumber('000123456789', 'US-NC')).toBe(true);
    });

    it('does not claim unimplemented controls or personal-data checks', () => {
        // The German control is format-only; Ontario checks the final day, not all birth fields.
        expect(isValidDriverLicenseNumber('B072RRE2I65', 'DE')).toBe(true);
        expect(isValidDriverLicenseNumber('A00000000000001', 'CA-ON')).toBe(true);
    });

    it.each([
        '',
        'US',
        'CA',
        'AU',
        'UK',
        'ZZ',
        'XK',
        'US-ZZ',
        'CA-ZZ',
        'AU-ZZ',
        'MX',
        'us-ca',
        'US-ca',
        'California',
        'toString',
        'constructor',
        '__proto__',
    ])('returns false for unsupported or noncanonical jurisdiction %j', (jurisdiction) => {
        expect(isValidDriverLicenseNumber('A1234567', jurisdiction)).toBe(false);
    });

    it.each([null, undefined, 12345678, true, {}, ['US-CA'], Symbol('licence'), 123n])(
        'rejects non-string runtime values without throwing: %s',
        (value) => {
            expect(Reflect.apply(isValidDriverLicenseNumber, undefined, [value, 'US-CA'])).toBe(
                false
            );
            expect(Reflect.apply(isValidDriverLicenseNumber, undefined, ['A1234567', value])).toBe(
                false
            );
        }
    );

    it('does not call user-defined coercion methods', () => {
        const value = {
            toString: () => {
                throw new Error('must not coerce');
            },
        };
        expect(Reflect.apply(isValidDriverLicenseNumber, undefined, [value, 'US-CA'])).toBe(false);
        expect(Reflect.apply(isValidDriverLicenseNumber, undefined, ['A1234567', value])).toBe(
            false
        );
    });

    it('covers every registry entry with source metadata and behavioral fixtures', () => {
        const codes = Object.keys(DRIVER_LICENSE_RULES);
        expect(Object.keys(driverLicenseCases).sort()).toEqual([...codes].sort());
        expect(codes.filter((code) => code.startsWith('US-'))).toHaveLength(51);
        expect(codes.filter((code) => code.startsWith('CA-'))).toHaveLength(13);
        expect(codes.filter((code) => code.startsWith('AU-'))).toHaveLength(8);
        for (const [code, rule] of Object.entries(DRIVER_LICENSE_RULES)) {
            expect(code).toMatch(/^[A-Z]{2}(?:-[A-Z]{2,3})?$/);
            expect(rule.name.length).toBeGreaterThan(0);
            expect(rule.scope.length).toBeGreaterThan(0);
            expect(rule.pattern.flags).not.toMatch(/[gy]/);
            expect(rule.sources.length).toBeGreaterThan(0);
            for (const source of rule.sources) expect(new URL(source).protocol).toBe('https:');
        }
    });

    it('exports the validator and jurisdiction type from the package entry point', () => {
        expect(publicValidator).toBe(isValidDriverLicenseNumber);
        expectTypeOf<PublicJurisdiction>().toEqualTypeOf<DriverLicenseJurisdiction>();
        expectTypeOf(isValidDriverLicenseNumber).toEqualTypeOf<
            (value: string, jurisdictionCode: string) => boolean
        >();
    });
});

describe('isValidDriverLicenseNumber input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from value',
        (whitespace) => {
            const value = 'A1234567';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidDriverLicenseNumber(candidate, 'US-CA')).toBe(true);
            }
        }
    );

    it.each([
        undefined,
        null,
        123,
        123n,
        true,
        Symbol('input'),
        [],
        ['A1234567'],
        new String('A1234567'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string value (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidDriverLicenseNumber, undefined, [value, 'US-CA'])).toBe(false);
    });
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from jurisdictionCode',
        (whitespace) => {
            const value = 'US-CA';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidDriverLicenseNumber('A1234567', candidate)).toBe(true);
            }
        }
    );

    it.each([
        undefined,
        null,
        123,
        123n,
        true,
        Symbol('input'),
        [],
        ['US-CA'],
        new String('US-CA'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string jurisdictionCode (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidDriverLicenseNumber, undefined, ['A1234567', value])).toBe(
            false
        );
    });
});
