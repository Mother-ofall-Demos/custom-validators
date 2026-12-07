const ISSN_SPLITTER = '-';
const ISSN_REGEX = /^\d{4}-\d{3}[\dX]$/; // 8 digits + 1 hyphen
const ISSN_EXPECTED_CHECK_DIGIT_REMAINDER_10 = 'X';

/**
 * Checks a hyphenated ISSN's ASCII format and modulo-11 checksum.
 *
 * Requires four ASCII digits, one ASCII hyphen, three ASCII digits and a final
 * ASCII digit or uppercase X representing ten. The first seven digits receive
 * weights 8 through 2. The check value is (11 - (weightedSum % 11)) % 11, with
 * ten encoded as X and zero encoded as 0.
 *
 * Does not trim whitespace, remove prefixes, accept compact eight-character
 * input, convert lowercase x or normalize Unicode. Leading zeros and the
 * original string are preserved; only payload digits are converted to numbers.
 * Assignment, registration and publication existence are not checked; an
 * all-zero value passes the checksum without establishing an assigned ISSN.
 *
 * Runtime type validation is not performed. RegExp.test applies string
 * conversion for the format check. Matching boxed strings or objects with
 * suitable conversion and replace operations can pass; other non-string
 * inputs may return false or throw.
 *
 * @param issn - Complete hyphenated ISSN with seven ASCII digits and its check character.
 * @returns True when the exact format and checksum pass; otherwise, false for
 * string inputs, including an empty string.
 * @throws {TypeError} If runtime string conversion fails, a matching input lacks
 * a callable replace method, or normalized values cannot support required
 * property access or payload-digit conversion.
 * @throws If custom property access, methods or conversion hooks throw;
 * their errors propagate unchanged.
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
 * isValidIssn(' 0317-8471 '); // false (no trimming)
 * isValidIssn('0317–8471'); // false (Unicode separator)
 * isValidIssn('０317-8471'); // false (non-ASCII digit)
 * isValidIssn(''); // false
 * ```
 */
export function isValidIssn(issn: string): boolean {
    if (!ISSN_REGEX.test(issn)) {
        return false;
    }

    const digits = issn.replace(ISSN_SPLITTER, '');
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
