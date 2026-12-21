import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
import { isValidDateParts } from '../../utilities/is-valid-date-parts/is-valid-date-parts.utility.ts';

const ISO_DATE_REGEX = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/;
const ISO_TIME_REGEX =
    /^[Tt](?:[01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9](?:\.[0-9]+)?(?:[Zz]|[+-](?:[01][0-9]|2[0-3]):[0-5][0-9])$/;

/**
 * Checks a strict ISO calendar-date or timezone-qualified timestamp profile.
 *
 * Accepts exact ASCII YYYY-MM-DD dates or YYYY-MM-DDTHH:mm:ss[.digits](Z|+HH:mm|-HH:mm)
 * timestamps after trimming, with lowercase t/z also supported. Years are 0000–9999 with
 * Gregorian leap rules; hours and offset hours are 00–23 and minutes/seconds are 00–59.
 * Fractions have one or more digits without conversion, rounding or a cap. No UTC conversion,
 * clock lookup or zone resolution occurs. Other ISO forms, leap seconds, 24:00, interior
 * whitespace and rollover dates fail. Checks calendar and syntax only.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param value - Complete ISO calendar-date or supported zoned timestamp string.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidIsoDate('2024-02-29'); // true
 * isValidIsoDate('0000-02-29'); // true (year zero follows Gregorian leap rules)
 * isValidIsoDate('2024-02-29T23:59:59Z'); // true
 * isValidIsoDate('2024-02-29t12:30:45.123456z'); // true
 * isValidIsoDate('2024-02-29T12:30:45+05:30'); // true
 * isValidIsoDate('2023-02-29'); // false (not a leap year)
 * isValidIsoDate('2024-04-31'); // false (no date rollover)
 * isValidIsoDate('2024-02-29T24:00:00Z'); // false (hour out of range)
 * isValidIsoDate('2024-02-29T12:30:45'); // false (timezone required)
 * isValidIsoDate('20240229'); // false (basic format unsupported)
 * isValidIsoDate(' 2024-02-29 '); // true (surrounding whitespace is trimmed)
 * isValidIsoDate(''); // false
 * ```
 */
export function isValidIsoDate(value: string): boolean {
    const normalizedValue = normalizeString(value);
    if (normalizedValue === null) {
        return false;
    }

    const date = ISO_DATE_REGEX.exec(normalizedValue.slice(0, 10));
    if (
        date === null ||
        (normalizedValue.length > 10 && !ISO_TIME_REGEX.test(normalizedValue.slice(10)))
    ) {
        return false;
    }

    const year = Number(date[1]);
    // The helper requires positive years; year 400 has year zero's Gregorian leap pattern.
    return isValidDateParts(year === 0 ? 400 : year, Number(date[2]), Number(date[3]));
}
