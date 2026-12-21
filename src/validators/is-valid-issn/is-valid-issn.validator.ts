import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';

const ISSN_SPLITTER = '-';
const ISSN_REGEX = /^\d{4}-\d{3}[\dX]$/; // 8 digits + 1 hyphen
const ISSN_EXPECTED_CHECK_DIGIT_REMAINDER_10 = 'X';

/**
 * Checks a hyphenated ISSN's ASCII format and modulo-11 checksum.
 *
 * Requires four ASCII digits, one literal hyphen, then three digits and an ASCII digit or
 * uppercase X after trimming. Uses descending weights 8–2 with the MOD 11 complement; a
 * remainder of ten maps to X. Leading zeros and all-zero strings are supported. Compact forms,
 * lowercase x, other separators and Unicode digits fail. Does not check publication
 * registration, assignment or existence.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param issn - Complete hyphenated ISSN with seven ASCII digits and its check character.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidIssn('0317-8471'); // true
 * isValidIssn('0268-540X'); // true (uppercase X represents ten)
 * isValidIssn('2049-3630'); // true (zero check digit)
 * isValidIssn('1234-5679'); // true (synthetic checksum example)
 * isValidIssn('0000-0000'); // true (synthetic checksum example)
 * isValidIssn('0317-847X'); // false (checksum)
 * isValidIssn('0268-5401'); // false (checksum)
 * isValidIssn('0268-540x'); // false (uppercase X required)
 * isValidIssn('03178471'); // false (hyphen required)
 * isValidIssn('ISSN 0317-8471'); // false (prefix is not removed)
 * isValidIssn(' 0317-8471 '); // true (surrounding whitespace is trimmed)
 * isValidIssn('0317–8471'); // false (Unicode separator)
 * isValidIssn('０317-8471'); // false (non-ASCII digit)
 * isValidIssn(''); // false
 * ```
 */
export function isValidIssn(issn: string): boolean {
    const normalizedIssn = normalizeString(issn);
    if (normalizedIssn === null) {
        return false;
    }

    if (!ISSN_REGEX.test(normalizedIssn)) {
        return false;
    }

    const digits = normalizedIssn.replace(ISSN_SPLITTER, '');
    const checkDigit = digits[digits.length - 1];

    let sum = 0;
    for (let i = 0; i < digits.length - 1; i++) {
        // the weights are 8, 7, 6, 5, 4, 3, 2 for the first 7 digits
        sum += parseInt(digits[i]!, 10) * (8 - i);
    }

    // The check value completes the weighted sum to a multiple of 11.
    const remainder11 = (11 - (sum % 11)) % 11;

    if (remainder11 === 10) {
        return checkDigit === ISSN_EXPECTED_CHECK_DIGIT_REMAINDER_10;
    } else if (remainder11 === 0) {
        return checkDigit === '0';
    }

    return checkDigit === remainder11.toString();
}
