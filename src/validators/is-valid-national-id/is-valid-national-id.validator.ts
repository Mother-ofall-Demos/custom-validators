import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
import { PASSPORT_COUNTRIES } from '../../enums/passport-countries.enum.ts';
import { NATIONAL_ID_COUNTRY_RULES } from '../../enums/national-id-country-rules.enum.ts';
import type { NationalIdCoverage } from '../../types/national-id-coverage.type.ts';

/**
 * Reports implementation coverage for an exact uppercase ISO 3166-1 alpha-2 code.
 *
 * Trims the country code before requiring exact uppercase assigned ISO 3166-1 alpha-2
 * membership; XK is excluded. Returns partial for an implemented profile, unsupported for an
 * assigned code without a verified applicable profile, and undefined for unknown codes or
 * non-string inputs. Unsupported does not imply that no identity documents exist.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param countryCode - Two uppercase ASCII letters optionally surrounded by whitespace.
 * @returns The coverage status, or undefined for unknown codes and non-string inputs.
 *
 * @example
 * ```ts
 * getNationalIdCoverage('ES'); // 'partial'
 * getNationalIdCoverage('US'); // 'unsupported'
 * getNationalIdCoverage('ZZ'); // undefined
 * ```
 */
export function getNationalIdCoverage(countryCode: string): NationalIdCoverage | undefined {
    const normalizedCountryCode = normalizeString(countryCode);
    if (normalizedCountryCode === null) {
        return undefined;
    }

    if (normalizedCountryCode === 'XK' || !Object.hasOwn(PASSPORT_COUNTRIES, normalizedCountryCode))
        return undefined;
    return Object.hasOwn(NATIONAL_ID_COUNTRY_RULES, normalizedCountryCode)
        ? 'partial'
        : 'unsupported';
}

/**
 * Checks a documented national personal identifier scheme offline.
 *
 * Trims the identifier and country code, then requires exact uppercase assigned ISO alpha-2
 * membership, excluding XK. Values must match their profile's character set and positional
 * separators; no global case folding, separator removal or Unicode digit conversion occurs.
 * Greek and Mongolian profiles explicitly permit native letters; case variants are accepted only
 * where documented. Unsupported countries fail without a generic fallback. Profiles have partial
 * coverage and can be format-only; controls and fields are checked only as documented in
 * docs/NATIONAL-IDS.md. Does not establish issuance, current status, ownership, nationality or
 * identity.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param value - Identifier including any required control characters.
 * @param countryCode - Uppercase ISO 3166-1 alpha-2 country or territory code.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidNationalId('12345678Z', 'ES'); // true
 * isValidNationalId('12345678A', 'ES'); // false
 * isValidNationalId('12345678Z', 'US'); // false
 * ```
 */
export function isValidNationalId(value: string, countryCode: string): boolean {
    const normalizedValue = normalizeString(value);
    if (normalizedValue === null) {
        return false;
    }

    const normalizedCountryCode = normalizeString(countryCode);
    if (normalizedCountryCode === null) {
        return false;
    }

    if (normalizedCountryCode === 'XK' || !Object.hasOwn(PASSPORT_COUNTRIES, normalizedCountryCode))
        return false;
    const rule = NATIONAL_ID_COUNTRY_RULES[normalizedCountryCode];
    if (rule === undefined) return false;
    return (
        rule.format.exec(normalizedValue)?.[0] === normalizedValue &&
        (rule.check?.(normalizedValue) ?? true)
    );
}
