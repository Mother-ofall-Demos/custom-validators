import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
import { luhnChecksum } from '../../utilities/luhn/luhn.utility.ts';
import { convertLettersToNumbers } from '../../utilities/convert-letters-to-numbers/convert-letters-to-numbers.utility.ts';

const ISIN_FIXED_LENGTH = 12;
const ISIN_FORMAT_REGEX = /^[A-Z]{2}[A-Z0-9]{9}[0-9]$/;

/**
 * Checks an International Securities Identification Number's format and Luhn checksum.
 *
 * Requires twelve characters after trimming: two uppercase ASCII letters, nine uppercase ASCII
 * letters/digits and a numeric control digit. Expands letters A=10 through Z=35 before the
 * shared decimal Luhn checksum. Leading zeros are preserved. Lowercase and interior separators
 * fail. Prefix membership and the national identifier's own rules are unchecked. Does not
 * establish issuance or security existence.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param isin - Complete uppercase ISIN string including its final check digit.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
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
    const normalizedIsin = normalizeString(isin);
    if (normalizedIsin === null) {
        return false;
    }

    // check that the length of given ISIN matches the fixed length
    if (normalizedIsin.length !== ISIN_FIXED_LENGTH) {
        return false;
    }

    // check that the ISIN matches the expected format
    if (!ISIN_FORMAT_REGEX.test(normalizedIsin)) {
        return false;
    }

    const expandedIsin = convertLettersToNumbers(normalizedIsin);

    return luhnChecksum(expandedIsin) === 0;
}
