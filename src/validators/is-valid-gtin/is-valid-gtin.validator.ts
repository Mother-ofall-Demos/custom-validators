import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';

const STRIP_CHARACTERS = /[^0-9]/g;
const GTIN_LENGTHS = [8, 12, 13, 14];

/**
 * Checks a normalized GTIN-8, GTIN-12, GTIN-13 or GTIN-14 checksum.
 *
 * After trimming, retains the existing removal of every non-ASCII-digit character, then accepts
 * digit counts 8, 12, 13 or 14 with a matching alternating 3/1 checksum from the right. This
 * permissive stripping also removes letters, punctuation and interior whitespace; it does not
 * convert Unicode digits. Leading zeros are preserved. Does not establish GS1 allocation,
 * registration, assignment or product existence.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param gtin - Candidate text; every non-ASCII-digit character is removed.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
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
    const normalizedGtin = normalizeString(gtin);
    if (normalizedGtin === null) {
        return false;
    }

    // strip non-numeric characters
    const strippedGtin = normalizedGtin.replace(STRIP_CHARACTERS, '');

    if (!GTIN_LENGTHS.includes(strippedGtin.length)) {
        return false;
    }

    const digits = strippedGtin.split('').map(Number);
    const checkDigit = digits.pop();

    const sum = digits.reverse().reduce((acc, digit, index) => {
        return acc + digit * (index % 2 === 0 ? 3 : 1);
    }, 0);

    const calculatedCheckDigit = (10 - (sum % 10)) % 10;

    return checkDigit === calculatedCheckDigit;
}
