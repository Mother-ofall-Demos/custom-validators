import { isValidIbanCountryCode } from '../is-valid-iban-country-code/is-valid-iban-country-code.validator.ts';

const BANK_INSTITUTION_CODE_REGEX = /^[A-Z0-9]+$/;
const LOCATION_CODE_REGEX = /^[A-Z0-9]+$/;
const BRANCH_CODE_REGEX = /^[A-Z0-9]+$/; // this is an optional part of the BIC

/**
 * Checks whether a BIC (Business Identifier Code) matches the supported format.
 *
 * Requires exactly 8 or 11 characters: a four-character bank/institution code,
 * a two-character country code supported by `IBAN_CODE_LENGTHS`, a two-character
 * location code, and an optional three-character branch code. Bank, location,
 * and branch codes accept uppercase ASCII letters and digits, including digits
 * in the bank/institution code. Country support follows the IBAN mapping.
 *
 * Does not trim whitespace, remove separators, or convert lowercase letters;
 * whitespace, lowercase letters, and non-ASCII characters return `false`.
 * This checks the implemented format rules only, not BIC registration or the
 * existence of the institution. The input must be a string; runtime type
 * validation is not performed.
 *
 * @param bic - The uppercase 8- or 11-character BIC string to validate.
 * @returns `true` if the BIC has the required length, supported country code,
 * and valid bank, location, and optional branch components; otherwise, `false`.
 * @throws {TypeError} If a non-string input causes access to the required string
 * properties or methods to fail at runtime.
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
    // a bic could be either 8 or 11 characters long, consisting of uppercase letters and digits
    const bicLength = bic.length;
    if (bicLength !== 8 && bicLength !== 11) {
        return false;
    }

    // split the BIC into its components: bank institution code, country code,
    // location code, and optional branch code
    const bankInstitutionCode = bic.slice(0, 4);
    const countryCode = bic.slice(4, 6);
    const locationCode = bic.slice(6, 8);
    const branchCode = bicLength === 11 ? bic.slice(8, 11) : null;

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
