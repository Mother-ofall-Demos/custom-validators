/**
 * Checks whether a string is a complete, syntactically valid JSON text.
 *
 * Uses the platform's `JSON.parse`, which implements the JSON grammar of RFC 8259 and
 * ECMA-404. Any JSON value is accepted at the top level, including strings, numbers,
 * booleans and `null`, not only objects and arrays. Exactly one value is permitted,
 * surrounded only by JSON whitespace: space, tab, line feed and carriage return. A byte order
 * mark, nonbreaking space and other Unicode whitespace fail, as do empty strings.
 *
 * JSON5 and JSONC extensions fail: comments, trailing commas, single quotes, unquoted keys,
 * `NaN`, `Infinity`, hexadecimal numbers, leading zeros, `+` signs and bare decimal points.
 * Strings must escape `"`, `\` and control characters U+0000–U+001F, and only the escapes
 * `\" \\ \/ \b \f \n \r \t` and `\uXXXX` are valid. Duplicate object keys, numbers too large
 * for a double such as `1e400`, and lone surrogates, escaped or raw, pass because the grammar
 * permits them; RFC 8259 discourages them for interoperability.
 *
 * Non-string runtime inputs return `false` without coercion; `JSON.parse` would otherwise
 * convert `123`, `null` or `['1']` to text and accept it. The whole value is parsed and then
 * discarded, so time and memory grow with input size; there is no size or depth limit, so
 * bound untrusted input first. No reviver runs and `__proto__` keys cannot pollute prototypes.
 * This checks syntax only, not a schema, the expected top-level type or the encoding used to
 * transmit the text.
 *
 * @param value - Candidate JSON text, already decoded to a string.
 * @returns `true` when the whole string is one valid JSON value with optional surrounding
 * JSON whitespace; otherwise, `false`, including for non-string runtime inputs.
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
    // JSON.parse converts other values to strings, so 123, null and objects with a toString
    // method would otherwise pass, and that method would run.
    if (typeof value !== 'string') {
        return false;
    }

    try {
        JSON.parse(value);
        return true;
    } catch {
        // For a string argument, JSON.parse throws only SyntaxError for invalid text.
        return false;
    }
}
