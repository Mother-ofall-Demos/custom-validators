import { luhnChecksum } from '../../utilities/luhn/luhn.utility.ts';

// const IMEI_LENGTH = 15;
const IMEI_REGEX = /^\d{15}$/;

/**
 * Checks an International Mobile Equipment Identity's format and Luhn checksum.
 *
 * Requires exactly 15 ASCII digits, including the final check digit. Does not
 * trim whitespace, remove separators, or convert Unicode digits. Leading zeros
 * are preserved; an all-zero identifier passes the checksum.
 *
 * This checks structure and mathematical consistency, not identifier allocation,
 * device existence, authenticity, or blacklist status. Input must be a string;
 * runtime type validation is not performed, so other values may be coerced or throw.
 *
 * @param imei - Complete 15-digit IMEI string including its final check digit.
 * @returns `true` if the required format and Luhn checksum pass; otherwise, `false`.
 * @throws {TypeError} If a non-string input cannot be coerced to a string or lacks
 * a required string method used by the checksum calculation.
 *
 * @example
 * ```ts
 * isValidImei('490154203237518'); // true
 * isValidImei('490154203237519'); // false (checksum)
 * isValidImei('49015420323751'); // false (14 digits)
 * isValidImei(' 490154203237518 '); // false (whitespace is not removed)
 * isValidImei('49015420-3237518'); // false (separator is not removed)
 * isValidImei('000000000000000'); // true (synthetic checksum example)
 * isValidImei(''); // false
 * ```
 */
export function isValidImei(imei: string): boolean {
    if (!IMEI_REGEX.test(imei)) {
        return false;
    }

    return luhnChecksum(imei) % 10 === 0;
}
