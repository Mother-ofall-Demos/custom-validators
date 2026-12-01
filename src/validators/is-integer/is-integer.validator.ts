/**
 * Checks whether a value is a finite, whole-number primitive.
 *
 * Follows `Number.isInteger` semantics without coercing the input. Numeric strings,
 * bigints, boxed numbers, `NaN`, and infinities return `false`. Both `0` and `-0`
 * return `true`. This check does not guarantee that the value is a safe integer;
 * floating-point rounding may already have occurred before the value is checked.
 *
 * @param value - The value to validate.
 * @returns `true` if the value is an integer; otherwise, `false`.
 *
 * @example
 * ```ts
 * isInteger(42); // true
 * isInteger(-7); // true
 * isInteger(3.14); // false
 * isInteger('42'); // false
 * ```
 */
export function isInteger(value: unknown): boolean {
    return typeof value === 'number' && Number.isInteger(value);
}
