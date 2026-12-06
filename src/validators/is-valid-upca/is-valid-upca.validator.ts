const UPC_A_LENGTH = 12;
const UPC_A_REGEX = /^[0-9]+$/;

/**
 * Checks a UPC-A / GTIN-12 string's format and GS1 modulo-10 checksum.
 *
 * Requires exactly twelve ASCII digits, including the final check digit. The
 * first eleven digits receive alternating weights 3 and 1 from the left. The
 * final digit must equal (10 - (weightedSum % 10)) % 10.
 *
 * Does not trim whitespace, remove separators, normalize Unicode or convert
 * other barcode representations. Leading zeros are preserved, and the original
 * string is unchanged. Only individual digits are converted to numbers.
 * GS1 prefix allocation, registration, assignment and product existence are not
 * checked; an all-zero string passes the checksum.
 *
 * Runtime type validation is not performed. Matching boxed strings and objects
 * with suitable length, indexed digit values and string conversion can pass.
 * Other non-string runtime inputs may return false or throw.
 *
 * @param upca - Complete twelve-digit ASCII UPC-A string including its check digit.
 * @returns True when the exact format and checksum pass. For string inputs,
 * returns false for invalid lengths, unsupported characters or checksum failures,
 * including an empty string.
 * @throws {TypeError} If input is null or undefined, or a runtime input or indexed
 * value cannot be converted to a string when that operation is reached.
 * @throws If custom property access or string-conversion hooks throw;
 * their errors propagate unchanged.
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
 * isValidUpcA(' 036000291452 '); // false (no trimming)
 * isValidUpcA('03600029145X'); // false (alphabetic check character)
 * isValidUpcA('０36000291452'); // false (non-ASCII digit)
 * isValidUpcA(''); // false
 * ```
 */
export function isValidUpcA(upca: string): boolean {
    if (upca.length !== UPC_A_LENGTH) {
        return false;
    }

    if (!UPC_A_REGEX.test(upca)) {
        return false;
    }

    const checkDigitFromInput = parseInt(upca[UPC_A_LENGTH - 1]!, 10);

    let oddPositionSum = 0;
    let sum = 0;
    for (let i = 0; i < UPC_A_LENGTH - 1; i++) {
        const digit = parseInt(upca[i]!, 10);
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
