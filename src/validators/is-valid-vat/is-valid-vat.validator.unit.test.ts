import { describe, expect, expectTypeOf, it } from 'vitest';
import {
    isValidVat as publicIsValidVat,
    VAT_ALGORITHM_GROUPS,
    VAT_COUNTRIES,
    VAT_COUNTRY_ALGORITHMS,
    VAT_PREFIXES,
    type VatAlgorithmGroup,
    type VatCountry,
    type VatCountryAlgorithm,
} from '../../../index.ts';
import referenceCases from '../../../test/vat-reference-cases.json' with { type: 'json' };
import { VAT_SHARED_JURISDICTIONS } from '../../enums/vat-shared-juristriction.enum.ts';
import { isValidVat } from './is-valid-vat.validator.ts';
import {
    getVatValidationStrategy,
    validateVatCountryIdentifier,
} from '../../utilities/vat-country-rules/vat-country-rules.utility.ts';
import { VAT_COUNTRY_RULES } from '../../enums/vat-country-rules.enum.ts';

describe('isValidVat', () => {
    it.each(Object.entries(VAT_PREFIXES))(
        'validates published %s examples and rejects corrupted structure',
        (prefix, country) => {
            const samples = referenceCases.filter(
                (sample) =>
                    sample.country === country &&
                    sample.expected &&
                    (prefix !== 'XI' || /^[0-9]+$/.test(sample.identifier))
            );
            expect(samples.length).toBeGreaterThan(0);
            for (const sample of samples) {
                expect(isValidVat(prefix + sample.identifier), prefix + sample.identifier).toBe(
                    true
                );
                expect(isValidVat(prefix + sample.identifier + '0'.repeat(20))).toBe(false);
                expect(isValidVat(prefix + '_' + sample.identifier.slice(1))).toBe(false);
                expect(isValidVat(prefix + sample.identifier + '\n')).toBe(true);
            }
        }
    );

    it.each([
        'EL094259217',
        'DE136695977',
        'FR41303265045',
        'IT00743110158',
        'ESB99286321',
        'BE0428759498',
        'GB980780685',
        'XI980780685',
        'NO995525829MVA',
        'CHE107787578IVA',
        'ATU13585626',
        'BG175074751',
        'CY10259033Z',
        'CZ25123890',
        'DK13585629',
        'EE100594103',
        'FI20774741',
        'HR33392005962',
        'HU12892313',
        'IE6433435E',
        'LT100001919018',
        'LU15027443',
        'LV40003521601',
        'MT11679113',
        'NL123456789B90',
        'PL8567346216',
        'PT501964844',
        'RO18547291',
        'SE123456789801',
        'SI50223055',
        'SK2022749620',
    ])('rejects a checksum mismatch in %s', (input) => {
        expect(isValidVat(input)).toBe(false);
    });

    it.each([
        '',
        'DE',
        '136695976',
        'GR094259216',
        'CH107787577IVA',
        'BR16727230000197',
        'IM980780684',
        'MC53000004605',
        'ZZ136695976',
        'toString',
        '__proto__',
        'de136695976',
        'De136695976',
        'DE13669597a',
        'DE136-695-976',
        'DE136.695.976',
        'ＤE136695976',
        'DE١36695976',
        'DE13669597６',
        'DΕ136695976',
        'DE136695976\0',
        'NO995525828',
        'CHE107787577',
        'CHE107787577MVA',
        'SE123456789702',
        'GBGD100',
        'GBHA501',
        'XIGD888810003',
        'XIHA888856782',
        'LV16117519997',
        'LV32867300679',
        'CZ991231123',
        'RO1630615123457',
        'DE123',
        'BE0000000000',
        'GB000000000',
        'NL000000000B01',
        'NL004495445B00',
        'CY12259033P',
        'CZ95123891',
        'IT00000000157',
        'IT00743111117',
        'SK2000000002',
    ])('rejects malformed, unrecognized or unverifiable %j', (input) => {
        expect(isValidVat(input)).toBe(false);
    });

    it('preserves the plain boolean public signature and export identity', () => {
        expectTypeOf(isValidVat).toEqualTypeOf<(vat: string) => boolean>();
        expect(publicIsValidVat).toBe(isValidVat);
    });

    it.each([null, undefined, 123, {}])('rejects non-string input %j', (input) => {
        expect(Reflect.apply(isValidVat, undefined, [input])).toBe(false);
    });
});

describe('VAT registry integrity', () => {
    it('classifies every inventory country exactly once with no unknown countries', () => {
        const entries = Object.entries(VAT_ALGORITHM_GROUPS).flatMap(([group, countries]) =>
            countries.map((country) => [country, group] as const)
        );
        expect(entries.length).toBe(Object.keys(VAT_COUNTRIES).length);
        expect(new Set(entries.map(([country]) => country)).size).toBe(entries.length);
        expect(entries.map(([country]) => country).sort()).toEqual(
            Object.keys(VAT_COUNTRIES).sort()
        );
        expect(Object.fromEntries(entries)).toEqual(VAT_COUNTRY_ALGORITHMS);
    });

    it('retains exact mappings and closed country/group unions in TypeScript', () => {
        expectTypeOf<VatCountryAlgorithm>().toEqualTypeOf<VatCountry>();
        expectTypeOf(VAT_COUNTRY_ALGORITHMS.DE).toEqualTypeOf<'ISO7064_MOD11_10'>();
        expectTypeOf(VAT_COUNTRY_ALGORITHMS.BR).toEqualTypeOf<'MULTI_VARIANT'>();
        expectTypeOf(VAT_COUNTRY_ALGORITHMS.AD).toEqualTypeOf<'UNVERIFIED'>();
        expectTypeOf<
            (typeof VAT_COUNTRY_ALGORITHMS)[VatCountry]
        >().toEqualTypeOf<VatAlgorithmGroup>();
    });

    it.each(Object.entries(VAT_PREFIXES))(
        'resolves recognized %s to a known, implemented country',
        (_prefix, country) => {
            expect(Object.hasOwn(VAT_COUNTRIES, country)).toBe(true);
            expect(getVatValidationStrategy(country).status).toBe('verified');
        }
    );

    it('keeps EL, XI, CHE and shared jurisdictions distinct from ISO prefix guessing', () => {
        expect(VAT_PREFIXES.EL).toBe('GR');
        expect(VAT_PREFIXES.XI).toBe('GB');
        expect(VAT_PREFIXES.CHE).toBe('CH');
        expect(VAT_SHARED_JURISDICTIONS).toEqual({ IM: 'GB', MC: 'FR' });
        expect(getVatValidationStrategy('IM')).toEqual(getVatValidationStrategy('GB'));
        expect(getVatValidationStrategy('MC')).toEqual(getVatValidationStrategy('FR'));
        expect(validateVatCountryIdentifier('IM', '980780684')).toBe(true);
        expect(validateVatCountryIdentifier('MC', '53000004605')).toBe(true);
    });

    it.each(VAT_ALGORITHM_GROUPS.UNVERIFIED)(
        'rejects the unverified %s scheme explicitly',
        (country) => {
            expect(getVatValidationStrategy(country)).toEqual({ status: 'unverified' });
            expect(validateVatCountryIdentifier(country, '123456789')).toBe(false);
        }
    );

    it('has a tested configuration for each implemented and classified scheme', () => {
        for (const country of Object.keys(VAT_COUNTRY_RULES)) {
            expect(Object.hasOwn(VAT_COUNTRIES, country)).toBe(true);
            expect(
                referenceCases.some((sample) => sample.country === country && sample.expected),
                country
            ).toBe(true);
        }
        for (const [country, group] of Object.entries(VAT_COUNTRY_ALGORITHMS)) {
            if (group !== 'UNVERIFIED' && group !== 'SHARED_JURISDICTION') {
                expect(Object.hasOwn(VAT_COUNTRY_RULES, country), country).toBe(true);
            }
        }
    });
});

describe('isValidVat input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from vat',
        (whitespace) => {
            const value = 'DE136695976';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidVat(candidate)).toBe(true);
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
        ['DE136695976'],
        new String('DE136695976'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string vat (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidVat, undefined, [value])).toBe(false);
    });
});
