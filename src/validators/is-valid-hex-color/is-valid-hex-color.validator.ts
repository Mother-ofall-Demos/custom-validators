import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';

const HEX_COLOR_REGEX = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;

/**
 * Checks a hexadecimal color string in #RGB or #RRGGBB format.
 *
 * Requires a literal # and exactly three or six ASCII hexadecimal digits after trimming,
 * accepting either case. Four/eight-digit alpha forms, bare digits, 0x prefixes, named colors
 * and functional notation are unsupported. Checks syntax without decoding or shorthand
 * expansion.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param hexColor - Color text with a mandatory hash and three or six hexadecimal digits.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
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
 * isValidHexColor(' #fff '); // true (surrounding whitespace is trimmed)
 * isValidHexColor('#ＦＦＦ'); // false (non-ASCII letters)
 * isValidHexColor(''); // false
 * ```
 */
export function isValidHexColor(hexColor: string): boolean {
    const normalizedHexColor = normalizeString(hexColor);
    if (normalizedHexColor === null) {
        return false;
    }

    return HEX_COLOR_REGEX.test(normalizedHexColor);
}
