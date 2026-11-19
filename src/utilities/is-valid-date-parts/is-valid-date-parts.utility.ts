/**
 * Checks Gregorian date parts without consulting the clock or normalizing dates.
 * @param year - Positive integer year.
 * @param month - Integer month from 1 to 12.
 * @param day - Integer day within that month.
 * @returns Whether all parts describe an actual calendar date.
 * @throws {TypeError} If a runtime value cannot be converted to a number, such as a symbol.
 * @example
 * ```ts
 * isValidDateParts(2000, 2, 29); // true
 * isValidDateParts(1900, 2, 29); // false
 * ```
 */
export function isValidDateParts(year: number, month: number, day: number): boolean {
    const date = new Date(0);
    date.setUTCFullYear(year, month - 1, day);
    return (
        year > 0 &&
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
    );
}
