import { isValidDateParts } from '../../utilities/is-valid-date-parts/is-valid-date-parts.utility.ts';
import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';

const MONTH_YEAR_PATTERN = /^([0-9]{2})\/([0-9]{2}|[0-9]{4})$/;
const ISO_DATE_PATTERN = /^([0-9]{4})-([0-9]{2})(?:-([0-9]{2}))?$/;

/**
 * Checks whether a card's expiry month is the reference month or later.
 *
 * Accepts ASCII MM/YY, MM/YYYY, YYYY-MM or YYYY-MM-DD strings after trimming, and valid Dates.
 * Rejects impossible calendar dates without rollover and interprets two-digit years as
 * 2000–2099. Comparison includes the entire expiry month; Dates use the host's local calendar
 * month. Both string arguments are trimmed. The reference defaults to a new current Date on each
 * call; supply it explicitly for reproducibility. Checks expiry-month comparison without
 * issuance or account verification.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Valid Date instances are also accepted. Other runtime types are rejected without coercion.
 * Caller-owned inputs are unchanged.
 *
 * @param expiry - Card expiry month or date in a supported format.
 * @param referenceDate - Date to compare against; defaults to the current date.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * unsupported runtime input types.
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
 * day means the first day of the month. String inputs are trimmed with the shared
 * normalizeString helper; interior characters and caller-owned inputs are unchanged.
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

    const normalizedValue = normalizeString(value);
    if (normalizedValue === null) {
        return null;
    }

    const monthYear = MONTH_YEAR_PATTERN.exec(normalizedValue);
    const isoDate = ISO_DATE_PATTERN.exec(normalizedValue);
    let year: number;
    let month: number;
    let day = 1;

    if (monthYear) {
        year = Number(monthYear[2]) + (normalizedValue.length === 5 ? 2000 : 0);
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
