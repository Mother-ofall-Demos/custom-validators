/**
 * Checks whether a value is a safe integer number primitive.
 *
 * Follows `Number.isSafeInteger` semantics without coercing the input. Accepts
 * integers from `Number.MIN_SAFE_INTEGER` through `Number.MAX_SAFE_INTEGER`,
 * including `0` and `-0`. Fractions, unsafe integers, non-number inputs, `NaN`,
 * and infinities return `false`. Checks the represented value; floating-point
 * rounding may already have occurred before the call.
 *
 * @param value - The value to validate.
 * @returns `true` if the value is a safe integer; otherwise, `false`.
 *
 * @example
 * ```ts
 * isSafeInteger(42); // true
 * isSafeInteger(Number.MIN_SAFE_INTEGER); // true
 * isSafeInteger(Number.MAX_SAFE_INTEGER + 1); // false
 * isSafeInteger(3.14); // false
 * isSafeInteger('42'); // false
 * ```
 */
export function isSafeInteger(value: unknown): boolean {
    return Number.isSafeInteger(value);
}
