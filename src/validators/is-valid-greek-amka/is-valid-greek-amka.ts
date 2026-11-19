import { luhnChecksum } from '../../utilities/luhn/luhn.utility.ts';
import { isValidDateParts } from '../../utilities/is-valid-date-parts/is-valid-date-parts.utility.ts';

const AMKA_LENGTH = 11;

/**
 * Checks a Greek AMKA's eleven ASCII digits, DDMMYY date, and Luhn checksum.
 *
 * Requires exactly eleven digits without normalization. Leading zeros are
 * preserved; whitespace, separators, letters, and non-ASCII digits are rejected.
 * The first six digits must describe an actual day/month/two-digit-year date.
 * Calendar validity is checked using 2000 + YY, allowing February 29 for YY=00;
 * this does not infer a person's birth century or apply a current-date cutoff.
 *
 * The final digit must satisfy decimal Luhn over the complete string. Serial
 * allocation, gender, registration, active status, and identity are not checked.
 * An all-zero input fails the date check despite its valid Luhn checksum.
 *
 * @param amka - Complete eleven-digit AMKA string, including its check digit.
 * @returns `true` when the length, ASCII digits, calendar date, and checksum
 * pass; otherwise, `false`.
 * @throws {TypeError} If a non-string runtime input causes access to required
 * string properties or methods to fail, such as null or undefined. Runtime
 * types are not checked; some non-string values instead return false.
 *
 * @example
 * ```ts
 * isValidGreekAmka('01013099997'); // true (published checksum example)
 * isValidGreekAmka('01013099999'); // false (checksum)
 * isValidGreekAmka('29020000005'); // true (synthetic leap-day example)
 * isValidGreekAmka('00010100006'); // false (day zero, despite a valid checksum)
 * isValidGreekAmka('00000000000'); // false (invalid date)
 * isValidGreekAmka('01013099997 '); // false (whitespace is not removed)
 * isValidGreekAmka(''); // false
 * ```
 */
export function isValidGreekAmka(amka: string): boolean {
    // check length
    if (amka.length !== AMKA_LENGTH) {
        return false;
    }

    // check that all characters are digits
    if (!/^\d+$/.test(amka)) {
        return false;
    }

    // AMKA stores DDMMYY. Use a leap-capable century for calendar validity only.
    const day = parseInt(amka.slice(0, 2), 10);
    const month = parseInt(amka.slice(2, 4), 10);
    const year = 2000 + parseInt(amka.slice(4, 6), 10);
    if (!isValidDateParts(year, month, day)) {
        return false;
    }

    // luhn checksum
    return luhnChecksum(amka) === 0;
}
