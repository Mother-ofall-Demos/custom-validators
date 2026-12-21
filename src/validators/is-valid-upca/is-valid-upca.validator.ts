import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';

const UPC_A_LENGTH = 12;
const UPC_A_REGEX = /^[0-9]+$/;

/**
 * Checks a UPC-A / GTIN-12 string's format and GS1 modulo-10 checksum.
 *
 * Requires exactly twelve ASCII decimal digits after trimming, including the control digit. Uses
 * payload weights 3 and 1, starting with 3, and completes the sum to a multiple of ten. Leading
 * zeros and all-zero values pass. Interior separators and Unicode digits fail. Does not expand
 * UPC-E or establish GS1 allocation, registration, product assignment or existence.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param upca - Complete twelve-digit ASCII UPC-A string including its check digit.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidUpcA('036000291452'); // true
 * isValidUpcA('042100005264'); // true
 * isValidUpcA('000000000017'); // true (leading zeros; synthetic checksum example)
 * isValidUpcA('000000000000'); // true (synthetic checksum example)
 * isValidUpcA('123456789012'); // true (synthetic checksum example)
 * isValidUpcA('036000291453'); // false (checksum)
 * isValidUpcA('03600029145'); // false (missing check digit)
 * isValidUpcA('0360002914520'); // false (too long)
 * isValidUpcA('036000-291452'); // false (hyphens are not removed)
 * isValidUpcA('036000 291452'); // false (spaces are not removed)
 * isValidUpcA(' 036000291452 '); // true (surrounding whitespace is trimmed)
 * isValidUpcA('03600029145X'); // false (alphabetic check character)
 * isValidUpcA('０36000291452'); // false (non-ASCII digit)
 * isValidUpcA(''); // false
 * ```
 */
export function isValidUpcA(upca: string): boolean {
    const normalizedUpca = normalizeString(upca);
    if (normalizedUpca === null) {
        return false;
    }

    if (normalizedUpca.length !== UPC_A_LENGTH) {
        return false;
    }

    if (!UPC_A_REGEX.test(normalizedUpca)) {
        return false;
    }

    const checkDigitFromInput = parseInt(normalizedUpca[UPC_A_LENGTH - 1]!, 10);

    let oddPositionSum = 0;
    let sum = 0;
    for (let i = 0; i < UPC_A_LENGTH - 1; i++) {
        const digit = parseInt(normalizedUpca[i]!, 10);
        if (i % 2 === 0) {
            oddPositionSum += digit;
        } else {
            sum += digit;
        }
    }

    sum += oddPositionSum * 3;

    const checkDigit = (10 - (sum % 10)) % 10;
    return checkDigit === checkDigitFromInput;
}
