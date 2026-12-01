import type { VatCountry } from '../../enums/vat-countries.enum.ts';
import type { VatValidationStrategy } from '../../types/vat-country-rules.type.ts';
import { VAT_COUNTRY_ALGORITHMS } from '../../enums/vat-country-algorithms.enum.ts';
import { VAT_SHARED_JURISDICTIONS } from '../../enums/vat-shared-juristriction.enum.ts';
import { VAT_COUNTRY_RULES } from '../../enums/vat-country-rules.enum.ts';

const UNKNOWN_STRATEGY = { status: 'unverified' } as const;

/**
 * Resolves a country's implemented scheme, including the two shared jurisdictions.
 * Does not authorize IM/MC prefixes, guess a country, or claim registration status.
 * @param country - A country code from VAT_COUNTRIES.
 * @returns A verified national rule or an explicitly unverified strategy.
 * @example
 * ```ts
 * getVatValidationStrategy('IM').status; // 'verified' (GB rules)
 * getVatValidationStrategy('AD').status; // 'unverified'
 * ```
 */
export function getVatValidationStrategy(country: VatCountry): VatValidationStrategy {
    const jurisdiction =
        country === 'IM' || country === 'MC' ? VAT_SHARED_JURISDICTIONS[country] : country;
    const rule =
        VAT_COUNTRY_ALGORITHMS[jurisdiction] === 'UNVERIFIED'
            ? undefined
            : VAT_COUNTRY_RULES[jurisdiction];
    return rule === undefined ? UNKNOWN_STRATEGY : { status: 'verified', rule };
}

/**
 * Applies a selected national scheme internally, without guessing a jurisdiction.
 * This helper is not a public country-argument API. It accepts only uppercase
 * ASCII letters, digits and RFC's ampersand, without normalization.
 * @param country - An explicit inventory country, including shared jurisdictions.
 * @param identifier - National portion, without a recognized jurisdiction prefix.
 * @returns Whether a verified strategy passes its full format and checksum checks.
 * @example
 * ```ts
 * validateVatCountryIdentifier('BR', '12ABC34501DE35'); // true
 * validateVatCountryIdentifier('AD', '12345678'); // false
 * ```
 */
export function validateVatCountryIdentifier(country: VatCountry, identifier: string): boolean {
    if (/[^A-Z0-9&]/.test(identifier)) {
        return false;
    }
    const strategy = getVatValidationStrategy(country);
    return (
        strategy.status === 'verified' &&
        strategy.rule.format.test(identifier) &&
        strategy.rule.checksum(identifier)
    );
}
