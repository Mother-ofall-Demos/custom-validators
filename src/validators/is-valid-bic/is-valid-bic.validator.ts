import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
import { isValidIbanCountryCode } from '../is-valid-iban-country-code/is-valid-iban-country-code.validator.ts';

const BANK_INSTITUTION_CODE_REGEX = /^[A-Z0-9]+$/;
const LOCATION_CODE_REGEX = /^[A-Z0-9]+$/;
const BRANCH_CODE_REGEX = /^[A-Z0-9]+$/; // this is an optional part of the BIC

/**
 * Checks whether a BIC (Business Identifier Code) matches the supported format.
 *
 * Requires 8 or 11 characters after trimming. Bank, location and optional branch codes accept
 * uppercase ASCII letters and digits, including digits in the bank code. Country support follows
 * IBAN_CODE_LENGTHS through isValidIbanCountryCode. Lowercase and interior whitespace remain
 * unsupported. Checks implemented syntax without BIC registration or institution lookup.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param bic - The uppercase 8- or 11-character BIC string to validate.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidBic('ABCDDE12'); // true (synthetic 8-character code)
 * isValidBic('ABCDDE12XYZ'); // true (optional branch code)
 * isValidBic('1234DE12'); // true (digits are accepted in the bank code)
 * isValidBic('abcdde12'); // false (lowercase is not converted)
 * isValidBic('ABCDUS12'); // false (country code is not in the IBAN mapping)
 * isValidBic('ABCD DE12'); // false (spaces are not removed)
 * isValidBic('ABCDDE12X'); // false (length must be 8 or 11)
 * isValidBic(''); // false
 * ```
 */
export function isValidBic(bic: string): boolean {
    const normalizedBic = normalizeString(bic);
    if (normalizedBic === null) {
        return false;
    }

    // a bic could be either 8 or 11 characters long, consisting of uppercase letters and digits
    const bicLength = normalizedBic.length;
    if (bicLength !== 8 && bicLength !== 11) {
        return false;
    }

    // split the BIC into its components: bank institution code, country code,
    // location code, and optional branch code
    const bankInstitutionCode = normalizedBic.slice(0, 4);
    const countryCode = normalizedBic.slice(4, 6);
    const locationCode = normalizedBic.slice(6, 8);
    const branchCode = bicLength === 11 ? normalizedBic.slice(8, 11) : null;

    // test for: valid bank institution code, valid country code, valid location code,
    // and optional valid branch code
    if (!BANK_INSTITUTION_CODE_REGEX.test(bankInstitutionCode)) {
        return false;
    }

    // test for: valid country code
    if (!isValidIbanCountryCode(countryCode)) {
        return false;
    }

    // test for: valid location code
    if (!LOCATION_CODE_REGEX.test(locationCode)) {
        return false;
    }

    // test for: valid branch code (if present)
    if (branchCode && !BRANCH_CODE_REGEX.test(branchCode)) {
        return false;
    }

    return true;
}
