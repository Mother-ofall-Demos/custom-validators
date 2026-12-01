import { describe, expect, it } from 'vitest';
import referenceCases from '../../../test/vat-reference-cases.json' with { type: 'json' };
import { VAT_COUNTRIES } from '../../enums/vat-countries.enum.ts';
import { validateVatCountryIdentifier } from './vat-country-rules.utility.ts';
import { VAT_COUNTRY_RULES } from '../../enums/vat-country-rules.enum.ts';

describe('validateVatCountryIdentifier', () => {
    it.each(referenceCases)(
        'returns $expected for $country $identifier',
        ({ country, identifier, expected }) => {
            // JSON data is narrowed using the country inventory before dispatch.
            const known = Object.keys(VAT_COUNTRIES).find((code) => code === country);
            expect(known).toBeDefined();
            expect(
                validateVatCountryIdentifier(country as keyof typeof VAT_COUNTRIES, identifier)
            ).toBe(expected);
        }
    );

    it.each(Object.keys(VAT_COUNTRY_RULES))(
        'rejects malformed input for national %s',
        (country) => {
            for (const input of ['', '0'.repeat(40), '!', '１２３４５６７８９', '1\n', 'abc']) {
                expect(
                    validateVatCountryIdentifier(country as keyof typeof VAT_COUNTRIES, input)
                ).toBe(false);
            }
        }
    );

    it.each([
        ['GB', 'GD888860018'],
        ['GB', 'HA888820107'],
        ['GB', 'HA888856700'],
        ['GB', '001234567'],
        ['GB', '100000055'],
        ['CZ', '1103492745'],
        ['CZ', '640903927'],
        ['EC', '8810034069001'],
        ['EC', '8868152120001'],
        ['EC', '8892397539001'],
        ['EC', '0170000610001'],
        ['EC', '1763154690001'],
        ['EC', '0160000610001'],
        ['EC', '0190115799001'],
        ['EC', '0926687856000'],
        ['EC', '1760001550000'],
        ['EC', '0992397535000'],
        ['NZ', '10000000'],
        ['NZ', '200000000'],
        ['MX', 'GODE561332GR8'],
        ['MX', 'VACE460910SX6'],
        ['BR', '00000000000000'],
        ['RU', '123456789037'],
        ['RU', '123456789046'],
        ['KR', '1008200276'],
    ] as const)('rejects exceptional invalid %s %s', (country, identifier) => {
        expect(validateVatCountryIdentifier(country, identifier)).toBe(false);
    });
});
