/**
 * Exact instant used for date comparisons: integer Unix epoch milliseconds plus any
 * fractional-second digits beyond the millisecond, kept as ASCII digits without rounding.
 */
export type DateInstant = readonly [milliseconds: number, subMilliseconds: string];
