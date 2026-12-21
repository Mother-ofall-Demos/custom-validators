import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
// 9 digits plus 2 dashes (format: XXX-XX-XXXX)
const SSN_LENGTH = 9 + 2;
const SSN_REGEX = /^\d{3}-\d{2}-\d{4}$/;

/**
 * Checks a US Social Security number against the implemented format and rules.
 *
 * Trims surrounding whitespace and requires nine ASCII digits in XXX-XX-XXXX format. Rejects
 * first groups 000, 666 or 900–999, second group 00, final group 0000 and all-identical digits.
 * Leading zeros are preserved. Interior whitespace, unhyphenated forms, alternative separators
 * and Unicode digits fail. Does not verify issuance, identity, activity or ownership. Use
 * synthetic data when testing.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param ssn - Complete hyphenated SSN string, optionally padded with whitespace.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * // Synthetic format examples; passing does not establish issuance.
 * isValidUsSsn('001-01-0001'); // true
 * isValidUsSsn('899-99-9998'); // true
 * isValidUsSsn('000-01-0001'); // false (first group is zero)
 * isValidUsSsn('666-01-0001'); // false (excluded first group)
 * isValidUsSsn('900-01-0001'); // false (first group is 900 or higher)
 * isValidUsSsn('001-00-0001'); // false (second group is zero)
 * isValidUsSsn('001-01-0000'); // false (third group is zero)
 * isValidUsSsn('111-11-1111'); // false (all nine digits are identical)
 * isValidUsSsn('001010001'); // false (hyphens are required)
 * isValidUsSsn(' 001-01-0001 '); // true (surrounding whitespace is trimmed)
 * isValidUsSsn('\t001-01-0001\n'); // true (surrounding tabs/newlines are trimmed)
 * isValidUsSsn('001- 01-0001'); // false (internal whitespace remains)
 * isValidUsSsn('\u200b001-01-0001'); // false (zero-width space is not trimmed)
 * isValidUsSsn(''); // false
 * ```
 */
export function isValidUsSsn(ssn: string): boolean {
    const normalizedSsn = normalizeString(ssn);
    if (normalizedSsn === null) {
        return false;
    }

    const trimmedSsn = normalizedSsn;

    // check the length first
    if (trimmedSsn.length !== SSN_LENGTH) {
        return false;
    }

    // check the format using the regex
    if (!SSN_REGEX.test(trimmedSsn)) {
        return false;
    }

    const firstPart = trimmedSsn.slice(0, 3);
    const secondPart = trimmedSsn.slice(4, 6);
    const thirdPart = trimmedSsn.slice(7);

    // check the invalid values of the first parts
    if (firstPart === '000' || firstPart === '666' || Number(firstPart) >= 900) {
        return false;
    }

    // check the invalid values of the second part
    if (secondPart === '00') {
        return false;
    }

    // check the invalid values of the third part
    if (thirdPart === '0000') {
        return false;
    }

    // check for repeated digits 0-9 for all of the string
    for (let i = 0; i <= 9; i++) {
        const digit = i.toString();
        if (
            trimmedSsn
                .split('-')
                .join('')
                .split('')
                .every((char) => char === digit)
        ) {
            return false;
        }
    }

    return true;
}
