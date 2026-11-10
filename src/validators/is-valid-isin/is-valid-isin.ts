import { luhnChecksum } from '../../utilities/luhn/luhn.utility.ts';
import { convertLettersToNumbers } from '../../utilities/convert-letters-to-numbers/convert-letters-to-numbers.utility.ts';

const ISIN_FIXED_LENGTH = 12;
const ISIN_FORMAT_REGEX = /^[A-Z]{2}[A-Z0-9]{9}[0-9]$/;

/**
 * Checks an International Securities Identification Number's format and Luhn checksum.
 *
 * Requires exactly 12 characters: two uppercase ASCII letters, nine uppercase
 * ASCII letters or digits, and a numeric check digit. Does not trim whitespace,
 * remove separators, or convert lowercase letters. Leading zeros are preserved.
 * The shared letter conversion expands A=10 through Z=35 before the decimal
 * Luhn check is applied.
 *
 * Prefix membership and the embedded national identifier's own rules or checksum
 * are not validated. Passing does not establish issuance or security existence.
 * Input must be a string; runtime type validation is not performed.
 *
 * @param isin - Complete uppercase ISIN string including its final check digit.
 * @returns `true` if the required structure and expanded decimal Luhn checksum
 * pass; otherwise, `false`.
 * @throws {TypeError} If a non-string input causes access to the required string
 * properties or methods to fail at runtime.
 *
 * @example
 * ```ts
 * isValidIsin('US0378331005'); // true
 * isValidIsin('GB00BYXJL758'); // true
 * isValidIsin('US0378331006'); // false (checksum)
 * isValidIsin('us0378331005'); // false (no case conversion)
 * isValidIsin('ZZ0000000008'); // true (synthetic; prefix is not looked up)
 * isValidIsin(''); // false
 * ```
 */
export function isValidIsin(isin: string): boolean {
    // check that the length of given ISIN matches the fixed length
    if (isin.length !== ISIN_FIXED_LENGTH) {
        return false;
    }

    // check that the ISIN matches the expected format
    if (!ISIN_FORMAT_REGEX.test(isin)) {
        return false;
    }

    const expandedIsin = convertLettersToNumbers(isin);

    return luhnChecksum(expandedIsin) === 0;
}
