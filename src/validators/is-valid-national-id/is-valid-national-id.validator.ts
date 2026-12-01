import { PASSPORT_COUNTRIES } from '../../enums/passport-countries.enum.ts';
import { NATIONAL_ID_COUNTRY_RULES } from '../../enums/national-id-country-rules.enum.ts';
import type { NationalIdCoverage } from '../../types/national-id-coverage.type.ts';

/**
 * Reports implementation coverage for an exact uppercase ISO 3166-1 alpha-2 code.
 * Unsupported means no sufficiently verified applicable ruleset was established
 * in the reviewed sources; it does not mean that no identity documents exist.
 * XK is excluded because it is not an assigned ISO 3166-1 code.
 * @param countryCode - Two uppercase ASCII letters with no surrounding whitespace.
 * @returns The coverage status, or undefined for an unknown code or runtime type.
 * @example
 * ```ts
 * getNationalIdCoverage('ES'); // 'partial'
 * getNationalIdCoverage('US'); // 'unsupported'
 * getNationalIdCoverage('ZZ'); // undefined
 * ```
 */
export function getNationalIdCoverage(countryCode: string): NationalIdCoverage | undefined {
    if (
        typeof countryCode !== 'string' ||
        countryCode === 'XK' ||
        !Object.hasOwn(PASSPORT_COUNTRIES, countryCode)
    )
        return undefined;
    return Object.hasOwn(NATIONAL_ID_COUNTRY_RULES, countryCode) ? 'partial' : 'unsupported';
}

/**
 * Checks a documented national personal identifier scheme offline.
 * Country codes must be exact uppercase assigned ISO alpha-2 codes; values must
 * use their documented character set and positional separators, without trimming,
 * case conversion, or unrestricted separator removal. Greek and Mongolian profiles
 * explicitly permit their native letters; case variants are accepted only where
 * specified by a profile. Unsupported countries and non-string values return false.
 * Format-only profiles are accepted when complete control rules were not verified.
 * Only documented scheme profiles are implemented; see docs/NATIONAL-IDS.md for coverage.
 * A passing format and checksum do not establish issuance, activity, or identity.
 * @param value - Identifier including any required control characters.
 * @param countryCode - Uppercase ISO 3166-1 alpha-2 country or territory code.
 * @returns True only if a supported scheme's implemented checks pass.
 * @example
 * ```ts
 * isValidNationalId('12345678Z', 'ES'); // true
 * isValidNationalId('12345678A', 'ES'); // false
 * isValidNationalId('12345678Z', 'US'); // false
 * ```
 */
export function isValidNationalId(value: string, countryCode: string): boolean {
    if (
        typeof value !== 'string' ||
        typeof countryCode !== 'string' ||
        countryCode === 'XK' ||
        !Object.hasOwn(PASSPORT_COUNTRIES, countryCode)
    )
        return false;
    const rule = NATIONAL_ID_COUNTRY_RULES[countryCode];
    if (rule === undefined) return false;
    return rule.format.exec(value)?.[0] === value && (rule.check?.(value) ?? true);
}
