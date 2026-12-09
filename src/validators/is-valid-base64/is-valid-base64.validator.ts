/**
 * Matches characters from the standard base64 alphabet followed by at most two `=` padding
 * characters. The caller also requires a length that is a multiple of four; together these
 * accept exactly whole 4-character quanta, the last of which may end in `=` or `==`.
 */
const BASE64_REGEX = /^[0-9a-zA-Z+/]*={0,2}$/;

/**
 * Checks whether a string is padded base64 text in the standard RFC 4648 alphabet.
 *
 * Accepts ASCII letters in either case, ASCII digits, `+` and `/`, grouped into 4-character
 * quanta. The final quantum may end in `=` or `==` padding, so the length must be a multiple
 * of four and `=` may appear only at the end. The empty string passes because it encodes zero
 * bytes, as in the RFC 4648 test vectors.
 *
 * Unpadded text, the URL-safe alphabet (`-` and `_`), whitespace and line breaks, including
 * MIME-style wrapped lines, `data:` URL prefixes, non-ASCII characters and lone surrogates
 * fail. There is no trimming, normalization or coercion; non-string runtime inputs return
 * false. Nonzero padding bits are accepted, so the non-canonical `YR==` passes as well as
 * `YQ==`, although RFC 4648 permits decoders to reject it.
 *
 * Passing establishes syntax only. Many ordinary words, such as `test` and `null`, are valid
 * base64, so this cannot tell whether text was intended as base64. The value is not decoded,
 * and its content, type and decoded size are not checked. Checking takes linear time without
 * a size limit; the regular expression loops over single characters, so large inputs do not
 * exhaust the stack.
 *
 * @param value - Candidate base64 text, without line breaks or a `data:` URL prefix.
 * @returns `true` when the string consists of whole padded base64 quanta in the standard
 * alphabet, including the empty string; otherwise, `false`, including for non-string
 * runtime inputs.
 *
 * @example
 * ```ts
 * isValidBase64('Zm9vYmFy'); // true
 * isValidBase64('Zm9vYg=='); // true
 * isValidBase64(''); // true (zero bytes)
 * isValidBase64('Zm9vYg'); // false (padding is required)
 * isValidBase64('Zm9v-_8='); // false (URL-safe alphabet)
 * isValidBase64('Zm9v\nYmFy'); // false (line break)
 * isValidBase64('Zm9v=YmF'); // false (padding before the end)
 * ```
 */
export function isValidBase64(value: string): boolean {
    if (typeof value !== 'string') {
        return false;
    }

    // Checking the length separately keeps the pattern to a single-character loop. Repeating
    // a 4-character group in the pattern needs regex stack space for each quantum and throws
    // a RangeError for inputs of a few million characters.
    return value.length % 4 === 0 && BASE64_REGEX.test(value);
}
