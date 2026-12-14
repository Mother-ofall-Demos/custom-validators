import { isValidDateParts } from '../../utilities/is-valid-date-parts/is-valid-date-parts.utility.ts';

const MONTH_YEAR_PATTERN = /^([0-9]{2})\/([0-9]{2}|[0-9]{4})$/;
const ISO_DATE_PATTERN = /^([0-9]{4})-([0-9]{2})(?:-([0-9]{2}))?$/;

/**
 * Checks whether a card's expiry month is the reference month or later.
 *
 * Both inputs accept a valid Date or an exact ASCII string in MM/YY, MM/YYYY,
 * YYYY-MM, or YYYY-MM-DD format. Two-digit years mean 2000 through 2099;
 * four-digit string years must be 0001 through 9999. Invalid calendar dates,
 * unsupported formats, and whitespace are rejected without normalization.
 * Timestamp strings are not accepted; pass a Date for a timestamp instead.
 *
 * Comparison uses calendar months, so the expiry month is inclusive and valid
 * day/time components do not affect the result. Date inputs and the default
 * reference use the host's local calendar month. The default reference is a
 * new Date created on each call. Inputs are not mutated.
 * Supply a reference date for reproducible results. No maximum future expiry,
 * card issuance, or payment eligibility checks are performed.
 *
 * @param expiry - Card expiry month or date in a supported format.
 * @param referenceDate - Date to compare against; defaults to the current date.
 * @returns `true` if both inputs are valid and the expiry month is not earlier
 * than the reference month; otherwise, `false`, including unsupported runtime types.
 *
 * @example
 * ```ts
 * isValidCardExpiry('2030-12-01', '2030-11-01'); // true
 * isValidCardExpiry('11/30', '2030-11-30'); // true (expiry month is inclusive)
 * isValidCardExpiry('11/2030', '2030-12-01'); // false (expired)
 * isValidCardExpiry('2030-02-30', '2030-01-01'); // false (invalid calendar date)
 * isValidCardExpiry('invalid', 'invalid'); // false
 *
 * const expiryDate = new Date('2030-12-01T00:00:00Z');
 * const referenceDate = new Date('2030-11-01T00:00:00Z');
 * isValidCardExpiry(expiryDate, referenceDate); // true
 * ```
 */
export function isValidCardExpiry(
    expiry: string | Date,
    referenceDate: string | Date = new Date()
): boolean {
    const expiryMonth = getCardExpiryMonth(expiry);
    const referenceMonth = getCardExpiryMonth(referenceDate);

    return expiryMonth !== null && referenceMonth !== null && expiryMonth >= referenceMonth;
}

/**
 * Parses supported expiry/date inputs into a zero-based calendar-month index.
 *
 * Uses native local year/month fields for valid Date inputs and exact Gregorian
 * date checks for ASCII strings. Two-digit slash years use 2000–2099; a missing
 * day means the first day of the month. No input is normalized or mutated.
 *
 * @param value - Date or exact MM/YY, MM/YYYY, YYYY-MM, or YYYY-MM-DD string.
 * @returns The year multiplied by twelve plus the zero-based month, or `null`
 * for an invalid date, unsupported format, or unsupported runtime type.
 *
 * @example
 * ```ts
 * getCardExpiryMonth('11/30'); // 24370
 * getCardExpiryMonth('2030-02-30'); // null
 * ```
 */
function getCardExpiryMonth(value: string | Date): number | null {
    if (value instanceof Date) {
        return Number.isNaN(value.getTime()) ? null : value.getFullYear() * 12 + value.getMonth();
    }

    if (typeof value !== 'string') {
        return null;
    }

    const monthYear = MONTH_YEAR_PATTERN.exec(value);
    const isoDate = ISO_DATE_PATTERN.exec(value);
    let year: number;
    let month: number;
    let day = 1;

    if (monthYear) {
        year = Number(monthYear[2]) + (value.length === 5 ? 2000 : 0);
        month = Number(monthYear[1]);
    } else if (isoDate) {
        year = Number(isoDate[1]);
        month = Number(isoDate[2]);
        day = Number(isoDate[3] ?? 1);
    } else {
        return null;
    }

    return isValidDateParts(year, month, day) ? year * 12 + month - 1 : null;
}
