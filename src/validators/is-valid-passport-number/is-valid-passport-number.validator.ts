import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
import { PASSPORT_COUNTRIES } from '../../enums/passport-countries.enum.ts';
import type { PassportCountry } from '../../enums/passport-countries.enum.ts';
import { PASSPORT_NUMBER_FORMATS } from '../../enums/passport-number-formats.enum.ts';

/**
 * Checks a passport number using a national format profile or a broad fallback.
 *
 * Trims both arguments and requires a two-letter PASSPORT_COUNTRIES code (ISO alpha-2 plus XK),
 * accepting ASCII letters in either case. Numbers require ASCII letters/digits; interior
 * whitespace, punctuation, MRZ fillers and Unicode lookalikes fail. Profiled countries must
 * match PASSPORT_NUMBER_FORMATS. Other recognized countries use the explicitly requested
 * nonempty ASCII-alphanumeric fallback without a length limit; this does not establish
 * national-format validity. Leading zeros are preserved. See docs/PASSPORTS.md for sources,
 * generations and limitations. Does not check issuance, expiry, identity or checksums.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param passportNumber - Passport number, optionally surrounded by whitespace.
 * @param countryCode - Two-letter issuing-country/territory code, not nationality.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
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
    const normalizedPassportNumber = normalizeString(passportNumber);
    if (normalizedPassportNumber === null) {
        return false;
    }

    const normalizedCountryCode = normalizeString(countryCode);
    if (normalizedCountryCode === null) {
        return false;
    }

    const number = normalizedPassportNumber;
    const country = normalizedCountryCode;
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
