import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
import { luhnChecksum } from '../../utilities/luhn/luhn.utility.ts';

// const IMEI_LENGTH = 15;
const IMEI_REGEX = /^\d{15}$/;

/**
 * Checks an International Mobile Equipment Identity's format and Luhn checksum.
 *
 * Requires exactly fifteen ASCII decimal digits after trimming with a matching Luhn checksum.
 * Leading zeros and all-zero values are supported. Interior whitespace, separators and Unicode
 * digits fail. Does not check device allocation, registration, existence or ownership.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param imei - Complete 15-digit IMEI string including its final check digit.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidImei('490154203237518'); // true
 * isValidImei('490154203237519'); // false (checksum)
 * isValidImei('49015420323751'); // false (14 digits)
 * isValidImei(' 490154203237518 '); // true (surrounding whitespace is trimmed)
 * isValidImei('49015420-3237518'); // false (separator is not removed)
 * isValidImei('000000000000000'); // true (synthetic checksum example)
 * isValidImei(''); // false
 * ```
 */
export function isValidImei(imei: string): boolean {
    const normalizedImei = normalizeString(imei);
    if (normalizedImei === null) {
        return false;
    }

    if (!IMEI_REGEX.test(normalizedImei)) {
        return false;
    }

    return luhnChecksum(normalizedImei) % 10 === 0;
}
