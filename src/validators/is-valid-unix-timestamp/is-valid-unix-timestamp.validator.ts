import type { UnixTimestampUnit } from '../../types/unix-timestamp-unit.type.ts';

/**
 * Largest absolute timestamp per unit whose instant a Date can represent. ECMAScript
 * time values span ±8.64e15 milliseconds (±100,000,000 days) around the Unix epoch;
 * both limits are safe integers, so every accepted value converts exactly.
 */
const MAX_ABSOLUTE_TIMESTAMP: Record<UnixTimestampUnit, number> = {
    seconds: 8.64e12,
    milliseconds: 8.64e15,
};

/**
 * Checks whether a number is a whole Unix timestamp in seconds or milliseconds.
 *
 * Accepts integer number primitives counting whole units from 1970-01-01T00:00:00Z,
 * whose instant a Date can represent: ±8.64e12 seconds or ±8.64e15 milliseconds,
 * inclusive. Negative values before the epoch, `0` and `-0` pass. Like Unix time and
 * Date, this ignores leap seconds. The unit defaults to seconds when omitted or undefined.
 *
 * Fractions, NaN, infinities and out-of-range integers fail. Numeric strings, bigints,
 * boxed numbers and other runtime types fail without coercion. Unsupported runtime
 * units, including abbreviations such as `ms`, fail rather than throwing.
 *
 * The range cannot detect a unit mix-up: a current millisecond timestamp read as seconds
 * still passes, as a date tens of thousands of years ahead. Use isValidDateRange for a
 * plausibility window. Passing does not establish when or whether an event occurred.
 *
 * @param timestamp - Whole number of units since the Unix epoch.
 * @param unit - `seconds` (default) or `milliseconds`.
 * @returns `true` when the timestamp is an integer within the Date-representable range
 * for its unit; otherwise, `false`, including for unsupported units or runtime types.
 *
 * @example
 * ```ts
 * isValidUnixTimestamp(1709251200); // true (2024-03-01T00:00:00Z)
 * isValidUnixTimestamp(1709251200000, 'milliseconds'); // true
 * isValidUnixTimestamp(-86400); // true (1969-12-31)
 * isValidUnixTimestamp(8.64e12); // true (latest Date-representable second)
 * isValidUnixTimestamp(8.64e12 + 1); // false
 * isValidUnixTimestamp(8.64e15, 'milliseconds'); // true
 * isValidUnixTimestamp(1709251200.5); // false (integer required)
 * isValidUnixTimestamp(Date.now(), 'milliseconds'); // true
 * ```
 */
export function isValidUnixTimestamp(
    timestamp: number,
    unit: UnixTimestampUnit = 'seconds'
): boolean {
    // Checking the type first keeps Object.hasOwn from converting objects to property keys.
    if (typeof unit !== 'string' || !Object.hasOwn(MAX_ABSOLUTE_TIMESTAMP, unit)) {
        return false;
    }

    return Number.isInteger(timestamp) && Math.abs(timestamp) <= MAX_ABSOLUTE_TIMESTAMP[unit];
}
