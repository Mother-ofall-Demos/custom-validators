import type { DateRangeOptions } from '../../types/date-range-options.type.ts';
import {
    compareDateInstants,
    dateToInstant,
} from '../../utilities/date-instant/date-instant.utility.ts';

/**
 * Checks whether a date falls within configurable inclusive or exclusive bounds.
 *
 * The value and each bound accept a valid Date or a string accepted by isValidIsoDate:
 * YYYY-MM-DD, or YYYY-MM-DDTHH:mm:ss[.digits](Z|+HH:mm|-HH:mm). Date-only strings mean
 * midnight UTC at the start of that day, so a later timestamp on an inclusive maximum's
 * day falls outside the range. Use the next day with maxInclusive false for whole days.
 *
 * Both endpoints are included by default. An omitted or undefined bound leaves that
 * side open; with neither bound, any supported date passes. Equal bounds accept only
 * that instant when both endpoints are inclusive. Reversed bounds always fail.
 *
 * Compares exact instants after applying written UTC offsets. Fractional seconds keep
 * every digit without rounding; Date instances have millisecond precision. Results do
 * not depend on the clock or host time zone. Inputs and options are not mutated,
 * trimmed, normalized or coerced. Unsupported runtime values, invalid Dates, malformed
 * bounds or inclusion flags, and null, array or non-object options return false.
 *
 * @param value - Date or ISO date/timestamp string to check.
 * @param options - Optional min/max bounds and independent minInclusive/maxInclusive flags.
 * @returns `true` when the value is a supported date that satisfies every configured
 * bound; otherwise, `false`, including for empty ranges and unsupported runtime inputs.
 * @throws If reading an option property invokes a getter or proxy that throws.
 *
 * @example
 * ```ts
 * const march = { min: '2024-03-01', max: '2024-04-01', maxInclusive: false };
 * isValidDateRange('2024-03-01', march); // true
 * isValidDateRange('2024-03-31T23:59:59.999Z', march); // true
 * isValidDateRange('2024-04-01', march); // false (exclusive maximum)
 * isValidDateRange('2024-03-01', { min: '2024-03-01', minInclusive: false }); // false
 * isValidDateRange('2024-03-01T05:30:00+05:30', { max: '2024-03-01' }); // true
 * isValidDateRange(new Date(Date.UTC(2024, 2, 15)), march); // true
 * isValidDateRange('2024-03-15', { min: '2024-04-01', max: '2024-03-01' }); // false
 * isValidDateRange('2024-02-30', march); // false (invalid date)
 * ```
 */
export function isValidDateRange(value: string | Date, options: DateRangeOptions = {}): boolean {
    if (typeof options !== 'object' || options === null || Array.isArray(options)) {
        return false;
    }

    const { min, max, minInclusive = true, maxInclusive = true } = options;

    if (typeof minInclusive !== 'boolean' || typeof maxInclusive !== 'boolean') {
        return false;
    }

    const instant = dateToInstant(value);
    const lower = min === undefined ? undefined : dateToInstant(min);
    const upper = max === undefined ? undefined : dateToInstant(max);

    if (instant === null || lower === null || upper === null) {
        return false;
    }

    // An open side uses a comparison that passes whether or not it is inclusive.
    // Reversed bounds need no separate check: no instant can satisfy both sides.
    const lowerComparison = lower === undefined ? 1 : compareDateInstants(instant, lower);
    const upperComparison = upper === undefined ? -1 : compareDateInstants(instant, upper);

    return (
        (minInclusive ? lowerComparison >= 0 : lowerComparison > 0) &&
        (maxInclusive ? upperComparison <= 0 : upperComparison < 0)
    );
}
