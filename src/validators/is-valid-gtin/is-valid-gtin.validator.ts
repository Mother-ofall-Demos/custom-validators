const STRIP_CHARACTERS = /[^0-9]/g;
const GTIN_LENGTHS = [8, 12, 13, 14];

/**
 * Checks a normalized GTIN-8, GTIN-12, GTIN-13 or GTIN-14 checksum.
 *
 * Removes every character outside ASCII 0–9, including whitespace, punctuation,
 * letters and non-ASCII digits, wherever it occurs. Unicode digits are discarded,
 * not converted to ASCII. Separator and label positions are not validated; ASCII
 * digits within labels remain part of the candidate. The remaining digit count
 * must be 8, 12, 13 or 14, including the final check digit.
 *
 * Payload weights alternate 3 and 1 starting at the rightmost payload digit.
 * The final digit must equal (10 - (weightedSum % 10)) % 10. Only individual
 * digits are converted to numbers, preserving leading zeros. The original
 * string is unchanged. GS1 prefix allocation, registration, assignment and
 * product existence are not checked; all-zero strings of supported lengths pass.
 *
 * Runtime type validation is not performed. Matching boxed strings and objects
 * whose custom replace method returns a valid GTIN string can pass. Other
 * non-string inputs may return false or throw, depending on their operations.
 *
 * @param gtin - Candidate text; every non-ASCII-digit character is removed.
 * @returns True when the remaining digits have a supported length and valid GS1
 * modulo-10 checksum; otherwise, false for string inputs, including empty input
 * or input containing no ASCII digits.
 * @throws {TypeError} If input is null, undefined or lacks a callable replace
 * method, an intermediate result lacks a required string/array operation, or
 * numeric conversion encounters a Symbol or an unconvertible runtime value.
 * @throws If custom property access, methods or conversion hooks throw;
 * their errors propagate unchanged.
 *
 * @example
 * ```ts
 * isValidGtin('96385074'); // true (GTIN-8)
 * isValidGtin('036000291452'); // true (GTIN-12)
 * isValidGtin('4006381333931'); // true (GTIN-13)
 * isValidGtin('10012345678902'); // true (GTIN-14)
 * isValidGtin('00000000000000'); // true (synthetic checksum example)
 * isValidGtin('GTIN: 9638-5074'); // true (letters and separators are removed)
 * isValidGtin('9638\n5074'); // true (line breaks are removed)
 * isValidGtin('abc96385074xyz'); // true (all non-digit letters are removed)
 * isValidGtin('９96385074'); // true (the extra fullwidth digit is discarded)
 * isValidGtin(' 036000291452 '); // true (spaces are removed)
 * isValidGtin('GTIN-8: 96385074'); // false (the label's ASCII 8 is retained)
 * isValidGtin('96385075'); // false (checksum)
 * isValidGtin('123456789'); // false (unsupported digit count)
 * isValidGtin('９６３８５０７４'); // false (no ASCII digits remain)
 * isValidGtin('letters-only'); // false (no ASCII digits remain)
 * isValidGtin(''); // false
 * ```
 */
export function isValidGtin(gtin: string): boolean {
    // strip non-numeric characters
    const strippedGtin = gtin.replace(STRIP_CHARACTERS, '');

    if (!GTIN_LENGTHS.includes(strippedGtin.length)) {
        return false;
    }

    const digits = strippedGtin.split('').map(Number);
    if (digits.length === 0) {
        return false;
    }

    const checkDigit = digits.pop();

    const sum = digits.reverse().reduce((acc, digit, index) => {
        return acc + digit * (index % 2 === 0 ? 3 : 1);
    }, 0);

    const calculatedCheckDigit = (10 - (sum % 10)) % 10;

    return checkDigit === calculatedCheckDigit;
}
