const EAN13_LENGTH = 13;
const EAN13_REGEX = /^[0-9]+$/;
const EAN13_EVEN_POSITIONS_MULTIPLIER = 3;

/**
 * Checks an EAN-13 / GTIN-13 string's format and GS1 modulo-10 checksum.
 *
 * Requires exactly thirteen ASCII digits, including the final check digit. The
 * first twelve digits receive alternating weights 1 and 3 from the left. The
 * final digit must equal (10 - (weightedSum % 10)) % 10.
 *
 * Does not trim whitespace, remove separators or normalize Unicode. Leading
 * zeros are preserved, and the original string is unchanged. Only individual
 * digits are converted to numbers, avoiding whole-number precision concerns.
 * GS1 prefix allocation, registration, assignment and product existence are not
 * checked; an all-zero string passes the checksum.
 *
 * Runtime type validation is not performed. Matching boxed strings can pass;
 * other non-string runtime inputs may return false, throw or be accepted through
 * custom properties, methods and string conversion.
 *
 * @param ean13 - Complete thirteen-digit ASCII EAN-13 string with its check digit.
 * @returns True when the exact format and checksum pass. For string inputs,
 * returns false for invalid lengths, unsupported characters or checksum failures,
 * including an empty string.
 * @throws {TypeError} If input is null or undefined, or a runtime input or an
 * intermediate result does not support a required operation such as split or map.
 * @throws If custom input property access, string conversion or methods throw.
 *
 * @example
 * ```ts
 * isValidEan13('6291041500213'); // true
 * isValidEan13('4006381333931'); // true
 * isValidEan13('0000000000017'); // true (leading zeros; synthetic checksum example)
 * isValidEan13('0000000000000'); // true (synthetic checksum example)
 * isValidEan13('6291041500214'); // false (checksum)
 * isValidEan13('629104150021'); // false (missing check digit)
 * isValidEan13('62910415002130'); // false (too long)
 * isValidEan13('629104-1500213'); // false (separators are not removed)
 * isValidEan13(' 6291041500213 '); // false (no trimming)
 * isValidEan13('６291041500213'); // false (non-ASCII digit)
 * isValidEan13(''); // false
 * ```
 */
export function isValidEan13(ean13: string): boolean {
    if (ean13.length !== EAN13_LENGTH) {
        return false;
    }

    if (!EAN13_REGEX.test(ean13)) {
        return false;
    }

    const digits = ean13.split('').map(Number);

    let sum = 0;
    let evenPositionsSum = 0;

    const checkDigit = digits[EAN13_LENGTH - 1];

    for (let i = 0; i < EAN13_LENGTH - 1; i++) {
        if ((i + 1) % 2 === 0) {
            evenPositionsSum += digits[i]!;
        } else {
            sum += digits[i]!;
        }
    }

    sum += evenPositionsSum * EAN13_EVEN_POSITIONS_MULTIPLIER;

    const calculatedCheckDigit = (10 - (sum % 10)) % 10;

    return checkDigit === calculatedCheckDigit;
}
