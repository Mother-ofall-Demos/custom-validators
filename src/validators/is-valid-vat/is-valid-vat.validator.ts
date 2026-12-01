import { VAT_PREFIXES } from '../../enums/vat-prefixes.enum.ts';
import { validateVatCountryIdentifier } from '../../utilities/vat-country-rules/vat-country-rules.utility.ts';

const PREFIXES_BY_LENGTH = Object.entries(VAT_PREFIXES).sort(
    ([left], [right]) => right.length - left.length
);

/**
 * Checks a recognized country-prefixed VAT identifier's format and checksum.
 *
 * Requires uppercase ASCII letters and digits, preserving leading zeros. Does
 * not trim, remove separators, uppercase, or guess a country from a bare number.
 * Resolves the longest recognized prefix, including EL→GR, XI→GB and CHE→CH.
 * NO requires MVA; CHE requires MWST, TVA, IVA or TPV; SE requires 01.
 * Unverified schemes and variants without a reliable checksum return false,
 * including short GB GD/HA codes, Czech historical nine-digit birth numbers,
 * and Latvian personal codes. XI permits numeric VAT schemes only.
 *
 * This synchronous, offline check does not establish registration, activity,
 * issuance, or eligibility for intra-community transactions. See docs/VAT.md
 * for supported variants and national schemes inaccessible without a prefix.
 * Input must be a string; runtime type validation is not performed.
 *
 * @param vat - Complete, strictly formatted VAT number including its recognized prefix.
 * @returns True only when all implemented local format and checksum checks pass;
 * false for malformed, unknown, unsupported, or checksum-invalid identifiers.
 * @throws {TypeError} If a non-string input lacks the required string methods.
 * @example
 * ```ts
 * isValidVat('DE136695976'); // true
 * isValidVat('FR40303265045'); // true
 * isValidVat('EL094259216'); // true
 * isValidVat('DE123456789'); // false (checksum)
 * isValidVat('de136695976'); // false (no normalization)
 * isValidVat(''); // false
 * ```
 */
export function isValidVat(vat: string): boolean {
    const input = vat.slice(0);
    if (!input.length || /[^A-Z0-9]/.test(input)) {
        return false;
    }
    for (const [prefix, country] of PREFIXES_BY_LENGTH) {
        if (!input.startsWith(prefix)) {
            continue;
        }
        const identifier = input.slice(prefix.length);
        if (prefix === 'XI' && /[^0-9]/.test(identifier)) {
            return false;
        }
        return validateVatCountryIdentifier(country, identifier);
    }
    return false;
}
