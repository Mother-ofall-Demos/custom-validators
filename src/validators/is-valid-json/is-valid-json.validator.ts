import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
/**
 * Checks whether a string is a complete, syntactically valid JSON text.
 *
 * Checks one complete RFC 8259 JSON text with native JSON.parse and no reviver after trimming.
 * Any top-level value passes, including scalars and null. Surrounding ECMAScript whitespace,
 * including a byte-order mark, is removed; only JSON whitespace is accepted between tokens.
 * JSON5/JSONC, empty strings and multiple values fail. Duplicate keys, numbers outside double
 * range and lone surrogates can pass. Parses the whole value without a size/depth cap; does not
 * validate schema, UTF-8 transport, key uniqueness or numeric precision.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param value - Candidate JSON text, already decoded to a string.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidJson('{"name": "Alice", "tags": ["admin"]}'); // true
 * isValidJson('[1, 2, 3]'); // true
 * isValidJson('"text"'); // true (any top-level value)
 * isValidJson('null'); // true
 * isValidJson('{name: "Alice"}'); // false (unquoted key)
 * isValidJson('[1, 2,]'); // false (trailing comma)
 * isValidJson("{'a': 1}"); // false (single quotes)
 * isValidJson('NaN'); // false
 * isValidJson(''); // false
 * ```
 */
export function isValidJson(value: string): boolean {
    const normalizedValue = normalizeString(value);
    if (normalizedValue === null) {
        return false;
    }

    // JSON.parse converts other values to strings, so 123, null and objects with a toString
    // method would otherwise pass, and that method would run.
    try {
        JSON.parse(normalizedValue);
        return true;
    } catch {
        // For a string argument, JSON.parse throws only SyntaxError for invalid text.
        return false;
    }
}
