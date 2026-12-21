import nationalIdCases from '../../../test/national-id-reference-cases.json' with { type: 'json' };
import { NATIONAL_ID_COUNTRY_RULES } from '../../enums/national-id-country-rules.enum.ts';
import type { NationalIdCoverage } from '../../types/national-id-coverage.type.ts';
import { describe, expect, expectTypeOf, it } from 'vitest';
import { PASSPORT_COUNTRIES } from '../../enums/passport-countries.enum.ts';
import { getNationalIdCoverage, isValidNationalId } from './is-valid-national-id.validator.ts';
import {
    getNationalIdCoverage as publicCoverage,
    isValidNationalId as publicValidator,
    type NationalIdCoverage as PublicCoverage,
} from '../../../index.ts';

// These helpers independently calculate check digits from synthetic payloads.
function pesel(payload: string): string {
    const weights = [1, 3, 7, 9, 1, 3, 7, 9, 1, 3];
    const sum = [...payload].reduce(
        (total, digit, index) => total + Number(digit) * (weights[index] ?? 0),
        0
    );
    return payload + ((10 - (sum % 10)) % 10);
}
function emso(payload: string): string {
    const weights = [7, 6, 5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
    const sum = [...payload].reduce(
        (total, digit, index) => total + Number(digit) * (weights[index] ?? 0),
        0
    );
    return payload + ((11 - (sum % 11)) % 11);
}

describe('isValidNationalId', () => {
    it.each([
        ['ES', '12345678Z'],
        ['ES', '00000000T'],
        ['ES', 'X1234567L'],
        ['ES', 'Y1234567X'],
        ['ES', 'Z1234567R'],
        ['ES', 'X01234567L'],
        ['ES', 'X11234567X'],
        ['HR', '12345678903'],
        ['TR', '12345678950'],
        ['PL', '02070803628'],
        ['SI', '0101000500004'],
    ])('accepts a documented %s example %s', (country, value) => {
        expect(isValidNationalId(value, country)).toBe(true);
    });

    it.each([
        ['ES', '12345678A'],
        ['ES', 'W1234567L'],
        ['ES', 'X21234567L'],
        ['ES', 'K1234567L'],
        ['HR', '12345678904'],
        ['TR', '02345678950'],
        ['TR', '12345678940'],
        ['TR', '12345678951'],
        ['PL', '02070803629'],
        ['SI', '0101000500007'],
        ['SI', '0101000490004'],
    ])('rejects an invalid %s example %s', (country, value) => {
        expect(isValidNationalId(value, country)).toBe(false);
    });

    it.each([
        ['ES', '12345678Z'],
        ['HR', '12345678903'],
        ['TR', '12345678950'],
        ['PL', '02070803628'],
        ['SI', '0101000500004'],
    ])('rejects altered formats and Unicode for %s', (country, valid) => {
        for (const value of [
            '',
            valid.slice(1),
            valid + '0',

            valid.slice(0, 2) + '-' + valid.slice(2),
            '１' + valid.slice(1),
        ]) {
            expect(isValidNationalId(value, country), JSON.stringify(value)).toBe(false);
        }
    });

    it('generates synthetic identifiers and rejects altered check characters', () => {
        for (let i = 0; i < 20; i++) {
            const dniPayload = String(30000000 + i).padStart(8, '0');
            const dni =
                dniPayload + 'TRWAGMYFPDXBNJZSQVHLCKE'.charAt(Number(BigInt(dniPayload) % 23n));
            const oibPayload = String(3000000000 + i);
            let residue = 10;
            for (const digit of oibPayload) {
                residue = (residue + Number(digit)) % 10 || 10;
                residue = (residue * 2) % 11;
            }
            const oib = oibPayload + ((11 - residue) % 10);
            const tcPayload = String(300000000 + i);
            const digits = [...tcPayload].map(Number);
            const odd = digits.filter((_, index) => index % 2 === 0).reduce((a, b) => a + b, 0);
            const even = digits.filter((_, index) => index % 2 === 1).reduce((a, b) => a + b, 0);
            const tenth = (((odd * 7 - even) % 10) + 10) % 10;
            const tc = tcPayload + tenth + ((digits.reduce((a, b) => a + b, 0) + tenth) % 10);
            const pl = pesel('002229' + String(i).padStart(4, '0'));
            const siPayload = '010100050' + String(i).padStart(3, '0');
            const si = emso(siPayload);
            for (const [country, valid] of [
                ['ES', dni],
                ['HR', oib],
                ['TR', tc],
                ['PL', pl],
                ['SI', si],
            ] as const) {
                if (country === 'SI' && valid.length !== 13) continue;
                expect(isValidNationalId(valid, country), `${country} ${valid}`).toBe(true);
                const replacement =
                    country === 'ES'
                        ? valid.endsWith('T')
                            ? 'R'
                            : 'T'
                        : String((Number(valid.slice(-1)) + 1) % 10);
                expect(isValidNationalId(valid.slice(0, -1) + replacement, country)).toBe(false);
            }
        }
    });

    it('requires uppercase Spanish letters and checks legacy NIE prefixes', () => {
        expect(isValidNationalId('12345678z', 'ES')).toBe(false);
        expect(isValidNationalId('x1234567L', 'ES')).toBe(false);
        expect(isValidNationalId('X11234567A', 'ES')).toBe(false);
    });

    it('validates PESEL century markers, leap days and calendar boundaries', () => {
        for (const payload of [
            '0082280000',
            '0002280000',
            '0022290000',
            '0042280000',
            '0062280000',
            '0021010000',
            '0092310000',
        ]) {
            expect(isValidNationalId(pesel(payload), 'PL'), payload).toBe(true);
        }
        for (const payload of [
            '0002300000',
            '0022310000',
            '0082290000',
            '0042290000',
            '0062290000',
            '0013010000',
            '0000000000',
            '0093010000',
            '0099010000',
            '0021000000',
        ]) {
            expect(isValidNationalId(pesel(payload), 'PL'), payload).toBe(false);
        }
    });

    it('validates Slovenian dates, possible centuries and checksum remainder one', () => {
        for (const payload of ['290200050000', '010199950000'])
            expect(isValidNationalId(emso(payload), 'SI')).toBe(true);
        for (const payload of ['310200050000', '000100050000', '010000050000'])
            expect(isValidNationalId(emso(payload), 'SI')).toBe(false);
        expect(isValidNationalId('0101000500010', 'SI')).toBe(false);
        // The payload's weighted sum has remainder 1, which cannot yield a digit.
        expect(isValidNationalId('0101000500080', 'SI')).toBe(false);
    });

    it('covers every implemented country profile with synthetic or official public examples', () => {
        expect(Object.keys(nationalIdCases).sort()).toEqual(
            Object.keys(NATIONAL_ID_COUNTRY_RULES).sort()
        );
        for (const [country, examples] of Object.entries(nationalIdCases)) {
            expect(examples.length, country).toBeGreaterThan(0);
            for (const value of examples) {
                expect(isValidNationalId(value, country), `${country}: ${value}`).toBe(true);
                for (const invalid of [
                    '',
                    '0'.repeat(128),
                    value.repeat(20),

                    '１' + value.slice(1),
                    value + '!',
                    value.slice(0, -1) + '😀',
                ]) {
                    expect(
                        isValidNationalId(invalid, country),
                        `${country}: ${JSON.stringify(invalid)}`
                    ).toBe(false);
                }
            }
        }
    });

    it.each([
        ['AE', '785200512345676', 'an Emirates number with the wrong country prefix'],
        ['TR', '00000000000', 'a zero-leading T.C. number despite its matching arithmetic'],
        ['DE', 'A22000129', 'an unassigned German card-series prefix'],
        ['DE', 'T22000I29', 'a forbidden letter in a German document serial'],
        ['FI', '131052G308T', 'an unsupported Finnish century marker'],
        ['CN', '11010519491231002x', 'a lowercase Chinese control character'],
        ['CN', '11010520000230002X', 'an impossible Chinese birth date'],
        ['SG', 'N1234567D', 'an unsupported Singapore identifier prefix'],
        ['CH', 'I1234567', 'a forbidden Swiss serial letter'],
        ['NL', 'IO1234567', 'the excluded Dutch document letter O'],
        ['NL', '000000000', 'a zero BSN placeholder'],
        ['GR', '094259216', 'a standalone AFM rather than a Greek national identifier'],
        ['GR', '01019012345', 'an AMKA-shaped value rather than a Greek national identifier'],
        ['GR', 'ΓΒ1094259216', 'a forbidden Personal Number prefix letter'],
        ['GR', 'ΑΒ1094259217', 'an incorrect embedded AFM control'],
        ['GR', 'ΑΒ1000000000', 'a reserved zero embedded AFM'],
        ['GH', 'GHA1234567890', 'missing Ghana PIN separators'],
        ['CR', '001230456', 'an invalid Costa Rican province prefix'],
        ['BG', '0000000000', 'an impossible EGN date despite its matching control'],
        ['BQ', '90010176', 'a legacy island code outside the Caribbean Netherlands ranges'],
        ['CW', '90010100', 'a reserved zero legacy island serial'],
        ['SX', '199001016901', 'an invalid current Sint Maarten regional code'],
        ['SX', '199001017000', 'a zero current Sint Maarten sequence'],
        ['LY', '019900000010', 'an invalid Libyan sex marker'],
        ['MO', '21234567', 'an unsupported Macao number prefix'],
        ['MN', 'AБ90010112', 'an ASCII lookalike in a Mongolian Cyrillic prefix'],
        ['PE', '123456789', 'a separately printed check digit appended to the Peruvian DNI'],
        ['RU', '12-34-567890', 'unsupported separators in a Russian domestic identity number'],
        ['KZ', '300000000440', 'an unrepresentable second-pass IIN control'],
        ['ER', '123456', 'a short laminated-card number'],
        ['ER', '12345678', 'an unverified electronic-card length'],
        ['PY', '1234', 'a civil-card number below the published input length'],
        ['PY', '123456789', 'a civil-card number above the published input length'],
        ['PY', '1234567-0', 'a tax check digit appended to the civil-card number'],
        ['SY', '0101234567', 'a national number shorter than eleven digits'],
        ['SY', '010123456789', 'a national number longer than eleven digits'],
        ['VE', 'E12345678', 'a foreign-resident card outside the national profile'],
        ['VE', 'V123456', 'a shorter legacy cédula outside the verified profile'],
        ['VE', 'V123.456.78', 'incorrect Venezuelan thousands grouping'],
        ['VE', 'V-12345678', 'an unverified separator after the nationality prefix'],
        ['VE', 'V12345678-0', 'a RIF tax check digit rather than a cédula'],
    ])('rejects %s input %s: %s', (country, value) => {
        expect(isValidNationalId(value, country)).toBe(false);
    });

    it('does not infer a neighboring country from a JMBG registration code', () => {
        for (const [country, neighbor] of [
            ['BA', 'ME'],
            ['ME', 'BA'],
            ['MK', 'SI'],
            ['SI', 'BA'],
        ] as const) {
            for (const value of nationalIdCases[neighbor]) {
                expect(isValidNationalId(value, neighbor)).toBe(true);
                expect(isValidNationalId(value, country)).toBe(false);
            }
        }
    });

    it('keeps every profile tied to an ISO code, deterministic expression and cited rules', () => {
        for (const [country, rule] of Object.entries(NATIONAL_ID_COUNTRY_RULES)) {
            expect(Object.hasOwn(PASSPORT_COUNTRIES, country), country).toBe(true);
            expect(country).not.toBe('XK');
            expect(rule.format.flags).not.toMatch(/[gy]/);
            expect(rule.identifier.length).toBeGreaterThan(0);
            expect(rule.scope.length).toBeGreaterThan(0);
            expect(rule.sources.length).toBeGreaterThan(0);
            for (const source of rule.sources) expect(new URL(source).protocol).toBe('https:');
        }
    });

    it('distinguishes coverage for all ISO countries and rejects unsupported ones', () => {
        const codes = Object.keys(PASSPORT_COUNTRIES).filter((code) => code !== 'XK');
        expect(codes).toHaveLength(249);
        const partial = Object.keys(NATIONAL_ID_COUNTRY_RULES);
        for (const country of codes) {
            expect(getNationalIdCoverage(country), country).toBe(
                partial.includes(country) ? 'partial' : 'unsupported'
            );
            if (!partial.includes(country))
                expect(isValidNationalId('12345678Z', country), country).toBe(false);
        }
    });
    it.each(['', 'es', 'XK', 'ZZ', 'toString', 'constructor', '__proto__'])(
        'rejects unknown country code %j',
        (code) => {
            expect(getNationalIdCoverage(code)).toBeUndefined();
            expect(isValidNationalId('12345678Z', code)).toBe(false);
        }
    );
    it.each([null, undefined, 123, {}, ['ES'], Symbol('ES')])(
        'returns false for non-string runtime values %j',
        (value) => {
            expect(Reflect.apply(isValidNationalId, undefined, [value, 'ES'])).toBe(false);
            expect(Reflect.apply(isValidNationalId, undefined, ['12345678Z', value])).toBe(false);
            expect(Reflect.apply(getNationalIdCoverage, undefined, [value])).toBeUndefined();
        }
    );
    it('exports the function and coverage types from the package entry point', () => {
        expect(publicValidator).toBe(isValidNationalId);
        expect(publicCoverage).toBe(getNationalIdCoverage);
        expectTypeOf<PublicCoverage>().toEqualTypeOf<NationalIdCoverage>();
        expectTypeOf(isValidNationalId).toEqualTypeOf<
            (value: string, countryCode: string) => boolean
        >();
    });
});

describe('getNationalIdCoverage input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from countryCode',
        (whitespace) => {
            const value = 'ES';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(getNationalIdCoverage(candidate)).toBe('partial');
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
        ['ES'],
        new String('ES'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string countryCode (case %#) without coercion', (value) => {
        expect(Reflect.apply(getNationalIdCoverage, undefined, [value])).toBeUndefined();
    });
});

describe('isValidNationalId input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from value',
        (whitespace) => {
            const value = '12345678Z';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidNationalId(candidate, 'ES')).toBe(true);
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
        ['12345678Z'],
        new String('12345678Z'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string value (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidNationalId, undefined, [value, 'ES'])).toBe(false);
    });
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from countryCode',
        (whitespace) => {
            const value = 'ES';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidNationalId('12345678Z', candidate)).toBe(true);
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
        ['ES'],
        new String('ES'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string countryCode (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidNationalId, undefined, ['12345678Z', value])).toBe(false);
    });
});
