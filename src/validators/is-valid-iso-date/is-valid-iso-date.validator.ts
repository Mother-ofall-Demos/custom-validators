import { isValidDateParts } from '../../utilities/is-valid-date-parts/is-valid-date-parts.utility.ts';

const ISO_DATE_REGEX = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/;
const ISO_TIME_REGEX =
    /^[Tt](?:[01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9](?:\.[0-9]+)?(?:[Zz]|[+-](?:[01][0-9]|2[0-3]):[0-5][0-9])$/;

/**
 * Checks a strict ISO calendar-date or timezone-qualified timestamp profile.
 *
 * Accepts YYYY-MM-DD or YYYY-MM-DDTHH:mm:ss[.digits](Z|+HH:mm|-HH:mm), using
 * ASCII digits and four-digit years 0000–9999. Lowercase t and z are also
 * accepted. Calendar dates follow Gregorian leap-year rules, including year
 * zero. Hours and offset hours must be 00–23; minutes, seconds and offset
 * minutes must be 00–59. Fractions require one or more digits, without a cap.
 *
 * Reuses isValidDateParts without accepting date rollover. Does not trim,
 * normalize Unicode, coerce runtime values, round fractions or modify input.
 * Checks written fields without converting to UTC, consulting the clock or
 * resolving time zones. An offset's real-world use is not verified; -00:00
 * is accepted as syntax. Date objects are not supported.
 *
 * Partial, basic, week and ordinal dates, expanded years, timezone-free times,
 * minute-only timestamps, comma fractions, leap seconds, 24:00 and intervals
 * are outside this profile.
 *
 * @param value - Complete ISO calendar-date or supported zoned timestamp string.
 * @returns True when the exact format, calendar date, time and offset ranges
 * pass; otherwise, false, including for non-string runtime inputs.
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
 * isValidIsoDate(' 2024-02-29 '); // false (no trimming)
 * isValidIsoDate(''); // false
 * ```
 */
export function isValidIsoDate(value: string): boolean {
    if (typeof value !== 'string') {
        return false;
    }

    const date = ISO_DATE_REGEX.exec(value.slice(0, 10));
    if (date === null || (value.length > 10 && !ISO_TIME_REGEX.test(value.slice(10)))) {
        return false;
    }

    const year = Number(date[1]);
    // The helper requires positive years; year 400 has year zero's Gregorian leap pattern.
    return isValidDateParts(year === 0 ? 400 : year, Number(date[2]), Number(date[3]));
}
