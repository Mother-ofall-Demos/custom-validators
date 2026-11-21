import { isValidDateParts } from '../is-valid-date-parts/is-valid-date-parts.utility.ts';

/**
 * Checks the surname padding and encoded date in a format-checked DVLA driver number.
 * Requires 16 uppercase ASCII characters in the documented Great Britain layout,
 * without spaces or an appended issue number. A surname's 9 padding must be trailing.
 * Female month codes add 50. The split two-digit year is tested in 2000–2099 to
 * establish a possible Gregorian date, without guessing age or using the clock.
 * Names, initials and the two security characters cannot be verified from the number alone.
 * @param value - Already format-checked sixteen-character DVLA driver number.
 * @returns Whether the surname padding and possible birth date pass.
 * @throws {TypeError} If a runtime argument lacks the required string operations.
 * @example
 * ```ts
 * britishDriverLicenseChecks('MORGA657054SM9IJ'); // true
 * britishDriverLicenseChecks('MORGA652304SM9IJ'); // false (30 February)
 * ```
 */
export function britishDriverLicenseChecks(value: string): boolean {
    if (/9[A-Z]/.test(value.slice(0, 5))) return false;
    const year = 2000 + Number(value.charAt(5) + value.charAt(10));
    const encodedMonth = Number(value.slice(6, 8));
    const month = encodedMonth > 50 ? encodedMonth - 50 : encodedMonth;
    return isValidDateParts(year, month, Number(value.slice(8, 10)));
}

/**
 * Checks Ontario's documented final day field in a format-checked licence number.
 * Requires one uppercase ASCII letter followed by fourteen digits, with no separators.
 * The Ontario Design System specifies a final value from 01 to 31. Other personal-data
 * encodings and any controls remain unchecked; this is not a full birth-date check.
 * @param value - Already format-checked fifteen-character Ontario licence number.
 * @returns Whether the last two digits are between 01 and 31 inclusive.
 * @throws {TypeError} If a runtime argument lacks the required string operations.
 * @example
 * ```ts
 * ontarioDriverLicenseChecks('A12345678900101'); // true
 * ontarioDriverLicenseChecks('A12345678900100'); // false
 * ```
 */
export function ontarioDriverLicenseChecks(value: string): boolean {
    const day = Number(value.slice(-2));
    return day >= 1 && day <= 31;
}
