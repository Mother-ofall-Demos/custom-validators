const HEX_COLOR_REGEX = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;

/**
 * Checks a hexadecimal color string in #RGB or #RRGGBB format.
 *
 * Requires a literal ASCII hash followed by exactly three or six ASCII
 * hexadecimal digits (0–9, a–f or A–F). Mixed letter case and all-zero values
 * are accepted. The complete input must match, without whitespace trimming,
 * Unicode normalization or shorthand expansion. The input string is unchanged.
 *
 * Four- and eight-digit alpha forms, bare hexadecimal digits, 0x prefixes,
 * named colors and functional color notation are unsupported. This checks only
 * the supported syntax; it does not parse or convert the color.
 *
 * Runtime type validation is not performed. RegExp.test implicitly converts
 * runtime inputs to strings, so matching boxed strings, single-element arrays
 * and string-like objects can pass. Values whose converted strings do not match
 * return false.
 *
 * @param hexColor - Color text with a mandatory hash and three or six hexadecimal digits.
 * @returns True when the complete string after runtime conversion matches a
 * supported format; otherwise, false, including for an empty string.
 * @throws {TypeError} If a runtime input is a Symbol or cannot be converted to a string.
 * @throws If custom input string-conversion hooks throw; their errors propagate unchanged.
 *
 * @example
 * ```ts
 * isValidHexColor('#f00'); // true (three digits)
 * isValidHexColor('#FF0000'); // true (six digits)
 * isValidHexColor('#aBc123'); // true (mixed case)
 * isValidHexColor('#000'); // true (leading zeros are preserved)
 * isValidHexColor('#000000'); // true
 * isValidHexColor('ff0000'); // false (hash required)
 * isValidHexColor('#abcd'); // false (four-digit alpha form unsupported)
 * isValidHexColor('#11223344'); // false (eight-digit alpha form unsupported)
 * isValidHexColor('#12'); // false (too few digits)
 * isValidHexColor('#ggg'); // false (non-hexadecimal characters)
 * isValidHexColor(' #fff '); // false (no trimming)
 * isValidHexColor('#ＦＦＦ'); // false (non-ASCII letters)
 * isValidHexColor(''); // false
 * ```
 */
export function isValidHexColor(hexColor: string): boolean {
    return HEX_COLOR_REGEX.test(hexColor);
}
