import type { DateRangeOptions } from '../../types/date-range-options.type.ts';
import {
    compareDateInstants,
    dateToInstant,
} from '../../utilities/date-instant/date-instant.utility.ts';

/**
 * Checks whether a date falls within configurable inclusive or exclusive bounds.
 *
 * Accepts valid Dates and isValidIsoDate strings for the value and optional min/max bounds. All
 * date strings are trimmed before parsing. Date-only strings mean midnight UTC; timestamps apply
 * their written offsets; Dates use their millisecond time value. Exact comparison preserves
 * every fractional digit without rounding or host-zone dependence. Inclusive flags default to
 * true; omitted or undefined bounds leave a side open. Equal bounds pass only with both
 * endpoints inclusive; reversed bounds fail. Malformed bounds, flags and null/array/non-object
 * options fail without coercion. Option getter errors propagate. Checks range membership without
 * issuance or event verification.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Valid Date instances are also accepted. Other runtime types are rejected without coercion.
 * Caller-owned inputs are unchanged.
 *
 * @param value - Date or ISO date/timestamp string to check.
 * @param options - Optional min/max bounds and independent minInclusive/maxInclusive flags.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * unsupported runtime input types.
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
