import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
import { weightedModulus } from '../../utilities/weighted-modulus/weighted-modulus.utility.ts';

const EAN8_LENGTH = 8;
const EAN8_REGEX = /^[0-9]+$/;
const EAN8_WEIGHTS = [3, 1, 3, 1, 3, 1, 3, 1] as const;

/**
 * Checks an EAN-8 / GTIN-8 string's format and GS1 modulo-10 checksum.
 *
 * Requires exactly eight ASCII decimal digits after trimming, including the control digit. Uses
 * weightedModulus with weights 3, 1, 3, 1, 3, 1, 3, 1 and requires remainder zero modulo ten.
 * Leading zeros and all-zero values are supported. Interior separators and Unicode digits fail.
 * Does not check GS1 allocation, registration, assignment or product existence, or infer other
 * barcode representations.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param ean - Complete eight-digit ASCII EAN-8 string including its check digit.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidEan8('96385074'); // true
 * isValidEan8('12345670'); // true (synthetic checksum example)
 * isValidEan8('00000017'); // true (leading zeros)
 * isValidEan8('00000000'); // true (synthetic checksum example)
 * isValidEan8('96385075'); // false (checksum)
 * isValidEan8('12345678'); // false (incorrect checksum weights)
 * isValidEan8('7'); // false (requires eight characters)
 * isValidEan8('9638507'); // false (too short)
 * isValidEan8('963850740'); // false (too long)
 * isValidEan8('9638-5074'); // false (separators are not removed)
 * isValidEan8(' 96385074 '); // true (surrounding whitespace is trimmed)
 * isValidEan8('９6385074'); // false (non-ASCII digit)
 * isValidEan8(''); // false
 * ```
 */
export function isValidEan8(ean: string): boolean {
    const normalizedEan = normalizeString(ean);
    if (normalizedEan === null) {
        return false;
    }

    if (normalizedEan.length !== EAN8_LENGTH || !EAN8_REGEX.test(normalizedEan)) {
        return false;
    }

    return weightedModulus(normalizedEan, EAN8_WEIGHTS, 10) === 0;
}
