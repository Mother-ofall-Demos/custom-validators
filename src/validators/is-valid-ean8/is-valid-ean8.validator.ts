import { weightedModulus } from '../../utilities/weighted-modulus/weighted-modulus.utility.ts';

const EAN8_LENGTH = 8;
const EAN8_REGEX = /^[0-9]+$/;
const EAN8_WEIGHTS = [3, 1, 3, 1, 3, 1, 3, 1] as const;

/**
 * Checks an EAN-8 / GTIN-8 string's format and GS1 modulo-10 checksum.
 *
 * Requires exactly eight ASCII digits, including the final check digit. The first
 * seven digits receive weights 3, 1, 3, 1, 3, 1, 3 from the left; the check digit
 * receives weight 1. Uses weightedModulus to require a total divisible by ten.
 *
 * No trimming, separator removal, Unicode normalization or runtime coercion is
 * performed. Leading zeros are preserved without whole-number conversion, and
 * the input is unchanged. GS1 prefix allocation, registration, assignment and
 * product existence are not checked; an all-zero string passes the checksum.
 *
 * @param ean - Complete eight-digit ASCII EAN-8 string including its check digit.
 * @returns True when the exact format and checksum pass; otherwise, false,
 * including for empty strings and non-string runtime inputs.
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
 * isValidEan8(' 96385074 '); // false (no trimming)
 * isValidEan8('９6385074'); // false (non-ASCII digit)
 * isValidEan8(''); // false
 * ```
 */
export function isValidEan8(ean: string): boolean {
    if (typeof ean !== 'string' || ean.length !== EAN8_LENGTH || !EAN8_REGEX.test(ean)) {
        return false;
    }

    return weightedModulus(ean, EAN8_WEIGHTS, 10) === 0;
}
