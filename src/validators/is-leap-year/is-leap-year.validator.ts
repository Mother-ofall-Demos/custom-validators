const LEAP_YEAR_LENGTH = 4;
const LEAP_YEAR_REGEX = /^(?:[0-9]{4})$/;

/**
 * Checks whether a four-digit year satisfies the Gregorian leap-year rule.
 *
 * Requires exactly four ASCII digits, representing years 0000–9999. Leading
 * zeros are accepted and interpreted in base ten, without century inference.
 * A year is leap when divisible by four, except century years must also be
 * divisible by 400. These arithmetic rules apply throughout the accepted range,
 * so 0000 is accepted as a leap year, without historical-calendar restrictions.
 *
 * Does not trim whitespace, normalize Unicode, accept signed or expanded years,
 * consult the current date or modify the input string. Runtime type validation
 * is not performed: matching boxed strings and objects with length 4 and suitable
 * string conversion can pass. Other non-string inputs may return false or throw.
 *
 * @param year - Exactly four ASCII decimal digits representing the year.
 * @returns True for a supported year string satisfying the leap-year rule;
 * otherwise, false for string inputs, including an empty string.
 * @throws {TypeError} If input is null or undefined, or a runtime input cannot be
 * converted to a string when the regular-expression or decimal parsing step is reached.
 * @throws If custom length-property access or string-conversion hooks throw;
 * their errors propagate unchanged.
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
 * isLeapYear(' 2024 '); // false (no trimming)
 * isLeapYear('２０２４'); // false (non-ASCII digits)
 * isLeapYear(''); // false
 * ```
 */
export function isLeapYear(year: string): boolean {
    if (year.length !== LEAP_YEAR_LENGTH) {
        return false;
    }

    if (!LEAP_YEAR_REGEX.test(year)) {
        return false;
    }

    const yearNumber = parseInt(year, 10);

    if (yearNumber % 4 !== 0) {
        return false;
    } else if (yearNumber % 100 !== 0 || yearNumber % 400 === 0) {
        return true;
    }

    return false;
}
