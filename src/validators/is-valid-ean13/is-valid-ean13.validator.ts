import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';

const EAN13_LENGTH = 13;
const EAN13_REGEX = /^[0-9]+$/;
const EAN13_EVEN_POSITIONS_MULTIPLIER = 3;

/**
 * Checks an EAN-13 / GTIN-13 string's format and GS1 modulo-10 checksum.
 *
 * Requires exactly thirteen ASCII decimal digits after trimming, including the control digit.
 * Uses alternating payload weights 1 and 3, completing the sum to a multiple of ten. Leading
 * zeros and all-zero values are preserved. Interior separators and Unicode digits fail. Does not
 * check GS1 prefix allocation, registration, product assignment or existence.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param ean13 - Complete thirteen-digit ASCII EAN-13 string with its check digit.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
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
 * isValidEan13(' 6291041500213 '); // true (surrounding whitespace is trimmed)
 * isValidEan13('６291041500213'); // false (non-ASCII digit)
 * isValidEan13(''); // false
 * ```
 */
export function isValidEan13(ean13: string): boolean {
    const normalizedEan13 = normalizeString(ean13);
    if (normalizedEan13 === null) {
        return false;
    }

    if (normalizedEan13.length !== EAN13_LENGTH) {
        return false;
    }

    if (!EAN13_REGEX.test(normalizedEan13)) {
        return false;
    }

    const digits = normalizedEan13.split('').map(Number);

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
