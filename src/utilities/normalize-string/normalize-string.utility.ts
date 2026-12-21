/**
 * Prepares a string for validation by removing surrounding ECMAScript whitespace.
 * Uses String.prototype.trim(), including line terminators, nonbreaking spaces and
 * byte-order marks. Interior characters, case, separators and Unicode spelling are
 * preserved. Zero-width spaces are not whitespace under this rule. No coercion or
 * mutation occurs; empty and whitespace-only strings normalize to an empty string.
 * @param value - Runtime input to check and trim.
 * @returns The trimmed string, or null for a non-string value without invoking its methods.
 * @example
 * ```ts
 * normalizeString('\t 00123 \n'); // '00123'
 * normalizeString('a b'); // 'a b'
 * normalizeString('   '); // ''
 * normalizeString(123); // null
 * ```
 */
export function normalizeString(value: unknown): string | null {
    return typeof value === 'string' ? value.trim() : null;
}
