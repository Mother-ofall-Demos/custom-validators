import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
import { VAT_PREFIXES } from '../../enums/vat-prefixes.enum.ts';
import { validateVatCountryIdentifier } from '../../utilities/vat-country-rules/vat-country-rules.utility.ts';

const PREFIXES_BY_LENGTH = Object.entries(VAT_PREFIXES).sort(
    ([left], [right]) => right.length - left.length
);

/**
 * Checks a recognized country-prefixed VAT identifier's format and checksum.
 *
 * Trims the complete VAT identifier, then requires a recognized VAT_PREFIXES prefix, uppercase
 * ASCII letters/digits, country-specific structure and a verified checksum. Prefixes resolve
 * longest first; arbitrary ISO codes are not inferred. Interior whitespace, separators,
 * lowercase and Unicode lookalikes fail. Unverified schemes and variants without a reliable
 * checksum fail; see docs/VAT.md for country coverage and sources. National rules tested
 * internally do not authorize new prefixes. Does not establish registration status, activity or
 * ownership.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param vat - Complete, strictly formatted VAT number including its recognized prefix.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidVat('DE136695976'); // true
 * isValidVat('FR40303265045'); // true
 * isValidVat('EL094259216'); // true
 * isValidVat('DE123456789'); // false (checksum)
 * isValidVat('de136695976'); // false (case is preserved)
 * isValidVat(''); // false
 * ```
 */
export function isValidVat(vat: string): boolean {
    const normalizedVat = normalizeString(vat);
    if (normalizedVat === null) {
        return false;
    }

    const input = normalizedVat.slice(0);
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
