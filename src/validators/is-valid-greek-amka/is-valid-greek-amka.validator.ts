import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
import { luhnChecksum } from '../../utilities/luhn/luhn.utility.ts';
import { isValidDateParts } from '../../utilities/is-valid-date-parts/is-valid-date-parts.utility.ts';

const AMKA_LENGTH = 11;

/**
 * Checks a Greek AMKA's eleven ASCII digits, DDMMYY date, and Luhn checksum.
 *
 * Requires eleven ASCII decimal digits after trimming: DDMMYY, four serial digits and a final
 * Luhn digit. Checks the encoded calendar date using a leap-capable 2000–2099 century without
 * age or century inference. Leading zeros are preserved. Interior whitespace, separators,
 * prefixes and Unicode digits fail. Does not establish issuance, identity or entitlement.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param amka - Complete eleven-digit AMKA string, including its check digit.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidGreekAmka('01013099997'); // true (published checksum example)
 * isValidGreekAmka('01013099999'); // false (checksum)
 * isValidGreekAmka('29020000005'); // true (synthetic leap-day example)
 * isValidGreekAmka('00010100006'); // false (day zero, despite a valid checksum)
 * isValidGreekAmka('00000000000'); // false (invalid date)
 * isValidGreekAmka('01013099997 '); // true (surrounding whitespace is trimmed)
 * isValidGreekAmka(''); // false
 * ```
 */
export function isValidGreekAmka(amka: string): boolean {
    const normalizedAmka = normalizeString(amka);
    if (normalizedAmka === null) {
        return false;
    }

    // check length
    if (normalizedAmka.length !== AMKA_LENGTH) {
        return false;
    }

    // check that all characters are digits
    if (!/^\d+$/.test(normalizedAmka)) {
        return false;
    }

    // AMKA stores DDMMYY. Use a leap-capable century for calendar validity only.
    const day = parseInt(normalizedAmka.slice(0, 2), 10);
    const month = parseInt(normalizedAmka.slice(2, 4), 10);
    const year = 2000 + parseInt(normalizedAmka.slice(4, 6), 10);
    if (!isValidDateParts(year, month, day)) {
        return false;
    }

    // luhn checksum
    return luhnChecksum(normalizedAmka) === 0;
}
