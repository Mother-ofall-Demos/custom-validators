import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';

const LEAP_YEAR_LENGTH = 4;
const LEAP_YEAR_REGEX = /^(?:[0-9]{4})$/;

/**
 * Checks whether a four-digit year satisfies the Gregorian leap-year rule.
 *
 * Requires exactly four ASCII decimal digits after trimming, including leading zeros and year
 * 0000. Applies Gregorian divisibility by 4, with century exceptions unless divisible by 400.
 * Short, signed, expanded and complete date representations are unsupported. This is an
 * arithmetic calendar check without a clock lookup.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param year - Exactly four ASCII decimal digits representing the year.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isLeapYear('2024'); // true
 * isLeapYear('2000'); // true (century divisible by 400)
 * isLeapYear('1900'); // false (century not divisible by 400)
 * isLeapYear('2023'); // false (not divisible by four)
 * isLeapYear('0096'); // true (leading zeros are decimal)
 * isLeapYear('0100'); // false (year 100, without century inference)
 * isLeapYear('0400'); // true
 * isLeapYear('0000'); // true (arithmetic rule includes year zero)
 * isLeapYear('9999'); // false
 * isLeapYear('24'); // false (four digits required)
 * isLeapYear('10000'); // false (expanded year unsupported)
 * isLeapYear(' 2024 '); // true (surrounding whitespace is trimmed)
 * isLeapYear('２０２４'); // false (non-ASCII digits)
 * isLeapYear(''); // false
 * ```
 */
export function isLeapYear(year: string): boolean {
    const normalizedYear = normalizeString(year);
    if (normalizedYear === null) {
        return false;
    }

    if (normalizedYear.length !== LEAP_YEAR_LENGTH) {
        return false;
    }

    if (!LEAP_YEAR_REGEX.test(normalizedYear)) {
        return false;
    }

    const yearNumber = parseInt(normalizedYear, 10);

    if (yearNumber % 4 !== 0) {
        return false;
    } else if (yearNumber % 100 !== 0 || yearNumber % 400 === 0) {
        return true;
    }

    return false;
}
