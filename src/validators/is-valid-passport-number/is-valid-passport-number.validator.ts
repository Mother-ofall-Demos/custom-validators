import { PASSPORT_COUNTRIES } from '../../enums/passport-countries.enum.ts';
import type { PassportCountry } from '../../enums/passport-countries.enum.ts';
import { PASSPORT_NUMBER_FORMATS } from '../../enums/passport-number-formats.enum.ts';

/**
 * Checks a passport number using a national format profile or a broad fallback.
 *
 * Requires an issuing-country/territory code from PASSPORT_COUNTRIES (ISO 3166-1
 * alpha-2, plus XK). Both inputs are trimmed and ASCII letters are accepted in
 * either case. Numbers must contain only ASCII letters and digits after trimming;
 * internal whitespace, punctuation, Unicode letters/digits, and MRZ fillers fail.
 * Leading zeros and caller-owned inputs are preserved.
 *
 * Profiled countries must match PASSPORT_NUMBER_FORMATS. Other recognized codes
 * use only the nonempty ASCII-alphanumeric check, with no assumed national length
 * or prefix restrictions. Thus a fallback result can accept arbitrary strings
 * such as 'A'; it does not establish national-format validity. Profiles cover the
 * documented document generations, not every historical or exceptional passport.
 * See docs/PASSPORTS.md for coverage and source qualifications.
 *
 * No registry, issuance, expiry, revocation, identity, or checksum checks are made.
 * This accepts the number itself, not an MRZ or its separate check digit.
 *
 * @param passportNumber - Passport number, optionally surrounded by whitespace.
 * @param countryCode - Two-letter issuing-country/territory code, not nationality.
 * @returns `true` for a recognized code and a matching national profile or broad
 * fallback; otherwise, `false`, including unsupported runtime input types.
 *
 * @example
 * ```ts
 * isValidPassportNumber('A12345678', 'US'); // true (synthetic format example)
 * isValidPassportNumber(' ab123456 ', ' ca '); // true (legacy Canadian shape)
 * isValidPassportNumber('A123456BC', 'CA'); // true (new Canadian shape)
 * isValidPassportNumber('AB1234567', 'GR'); // true
 * isValidPassportNumber('123', 'US'); // false (national format)
 * isValidPassportNumber('A', 'AF'); // true (broad fallback only)
 * isValidPassportNumber('AB 123456', 'BR'); // false (internal space)
 * isValidPassportNumber('A12345678', 'ZZ'); // false (unknown code)
 * isValidPassportNumber('', 'US'); // false
 * ```
 */
export function isValidPassportNumber(passportNumber: string, countryCode: string): boolean {
    if (typeof passportNumber !== 'string' || typeof countryCode !== 'string') {
        return false;
    }

    const number = passportNumber.trim();
    const country = countryCode.trim();
    if (!/^[A-Za-z0-9]+$/.test(number) || !/^[A-Za-z]{2}$/.test(country)) {
        return false;
    }

    const normalizedCountry = country.toUpperCase();
    if (!isPassportCountry(normalizedCountry)) {
        return false;
    }

    const format = PASSPORT_NUMBER_FORMATS[normalizedCountry];
    return format ? format.pattern.test(number.toUpperCase()) : true;
}

/**
 * Narrows a code by checking own membership in the bundled passport inventory.
 * @param code - Already normalized country/territory code to look up.
 * @returns Whether the code is an own key; inherited properties return false.
 * @example
 * ```ts
 * isPassportCountry('US'); // true
 * isPassportCountry('ZZ'); // false
 * ```
 */
function isPassportCountry(code: string): code is PassportCountry {
    return Object.hasOwn(PASSPORT_COUNTRIES, code);
}
