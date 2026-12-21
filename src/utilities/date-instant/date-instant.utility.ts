import type { DateInstant } from '../../types/date-instant.type.ts';
import { isValidIsoDate } from '../../validators/is-valid-iso-date/is-valid-iso-date.validator.ts';
import { normalizeString } from '../normalize-string/normalize-string.utility.ts';

const MILLISECONDS_PER_MINUTE = 60_000;

/**
 * Converts a valid Date or a string accepted by isValidIsoDate into an exact instant.
 *
 * Date instances use their millisecond time value, independently of the host time zone.
 * Date-only strings mean midnight UTC at the start of that day, as in ECMAScript's
 * Date.parse. Timestamps subtract their written UTC offset; `Z`, `+00:00` and `-00:00`
 * are equivalent. Years 0000–0099 stay literal rather than mapping to the 1900s.
 *
 * The first three fractional-second digits become milliseconds. Later digits are kept
 * as an ASCII digit string, without rounding, conversion or a length cap. Trailing
 * zeros are not removed; compareDateInstants treats them as insignificant. Inputs are
 * trimmed with String.prototype.trim() before parsing. No other normalization,
 * coercion or mutation occurs.
 *
 * @param value - Valid Date, or a complete isValidIsoDate date or zoned timestamp string.
 * @returns The epoch milliseconds and remaining fractional digits, or `null` for invalid
 * Dates, strings that isValidIsoDate rejects, and other runtime types.
 *
 * @example
 * ```ts
 * dateToInstant('2024-03-01'); // [1709251200000, '']
 * dateToInstant('2024-02-29T12:30:45.1234567+05:30'); // [1709190045123, '4567']
 * dateToInstant(new Date(Date.UTC(2024, 2, 1))); // [1709251200000, '']
 * dateToInstant('2024-02-30'); // null
 * dateToInstant(new Date(NaN)); // null
 * ```
 */
export function dateToInstant(value: unknown): DateInstant | null {
    if (value instanceof Date) {
        const milliseconds = value.getTime();
        return Number.isNaN(milliseconds) ? null : [milliseconds, ''];
    }

    const normalizedValue = normalizeString(value);
    if (normalizedValue === null || !isValidIsoDate(normalizedValue)) {
        return null;
    }

    // setUTCFullYear keeps two-digit years literal, unlike Date.UTC's 1900-based mapping.
    const date = new Date(0);
    date.setUTCFullYear(
        Number(normalizedValue.slice(0, 4)),
        Number(normalizedValue.slice(5, 7)) - 1,
        Number(normalizedValue.slice(8, 10))
    );

    if (normalizedValue.length === 10) {
        return [date.getTime(), ''];
    }

    // isValidIsoDate fixes THH:mm:ss at indexes 10-18, then an optional `.digits`
    // fraction and either a one-character `Z` or a six-character `±HH:mm` offset.
    const zoneLength = normalizedValue.endsWith('Z') || normalizedValue.endsWith('z') ? 1 : 6;
    const fraction = normalizedValue.slice(19, normalizedValue.length - zoneLength).slice(1);
    const offsetSign = normalizedValue.charAt(normalizedValue.length - 6) === '-' ? -1 : 1;
    const offsetMinutes =
        zoneLength === 1
            ? 0
            : offsetSign *
              (Number(normalizedValue.slice(-5, -3)) * 60 + Number(normalizedValue.slice(-2)));

    date.setUTCHours(
        Number(normalizedValue.slice(11, 13)),
        Number(normalizedValue.slice(14, 16)),
        Number(normalizedValue.slice(17, 19)),
        Number(fraction.slice(0, 3).padEnd(3, '0'))
    );

    // The written fields are local to the offset; subtracting it gives the UTC instant.
    return [date.getTime() - offsetMinutes * MILLISECONDS_PER_MINUTE, fraction.slice(3)];
}

/**
 * Orders two instants produced by dateToInstant, without rounding sub-millisecond digits.
 *
 * Milliseconds are compared first. Equal milliseconds then compare their remaining
 * fractional digits after right-padding the shorter string with zeros, so `'5'` and
 * `'500'` are equal and `'1'` follows `'09'`.
 *
 * Preconditions are not checked: both instants must hold integer milliseconds and
 * ASCII decimal digit strings, as returned by dateToInstant.
 *
 * @param left - First instant.
 * @param right - Second instant.
 * @returns `-1` when left is earlier, `0` when both are the same instant, or `1`
 * when left is later.
 *
 * @example
 * ```ts
 * compareDateInstants([1000, ''], [1001, '']); // -1
 * compareDateInstants([1000, '5'], [1000, '500']); // 0
 * compareDateInstants([1000, '1'], [1000, '09']); // 1
 * ```
 */
export function compareDateInstants(left: DateInstant, right: DateInstant): -1 | 0 | 1 {
    const [leftMilliseconds, leftFraction] = left;
    const [rightMilliseconds, rightFraction] = right;

    if (leftMilliseconds !== rightMilliseconds) {
        return leftMilliseconds < rightMilliseconds ? -1 : 1;
    }

    // Equal-length ASCII digit strings sort lexicographically in numeric order.
    const length = Math.max(leftFraction.length, rightFraction.length);
    const leftDigits = leftFraction.padEnd(length, '0');
    const rightDigits = rightFraction.padEnd(length, '0');

    if (leftDigits === rightDigits) {
        return 0;
    }

    return leftDigits < rightDigits ? -1 : 1;
}
