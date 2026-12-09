import type { HexOptions } from '../../types/hex-options.type.ts';

const NON_HEX_DIGIT = /[^0-9A-Fa-f]/;

/**
 * Checks a hexadecimal string against digit length bounds and a prefix policy.
 *
 * Accepts ASCII digits and letters A–F in either case, including leading zeros.
 * The default requires one or more digits with no upper bound. `minLength` must be a
 * positive safe integer, and `maxLength` must be a positive safe integer or `Infinity`.
 * Both bounds are inclusive. Equal bounds require an exact length, and a maximum below
 * the minimum fails every input. Both odd and even digit counts are supported.
 *
 * A leading `0x` or `0X` is forbidden by default. Set `prefix` to `'optional'` to accept
 * either spelling or a bare string, or `'required'` to require one of the two spellings.
 * Length excludes the prefix, so a prefix by itself always fails. Signs, whitespace,
 * separators, `#` and non-ASCII characters fail without trimming, normalization or coercion.
 * The digits are checked as text without decoding or converting to a number.
 *
 * @param value - Candidate hexadecimal string.
 * @param options - Optional digit bounds and prefix policy. Omitted or undefined fields use defaults.
 * @returns `true` when the string meets the digit, length and prefix rules. Returns `false`
 * for non-string inputs, malformed option fields, and null, array or non-object options.
 * @throws If reading an option property invokes a getter or proxy that throws.
 *
 * @example
 * ```ts
 * isValidHex('00aF'); // true
 * isValidHex('0xAf'); // false (prefix forbidden by default)
 * isValidHex('0XAf', { prefix: 'optional' }); // true
 * isValidHex('Af', { prefix: 'required' }); // false (prefix missing)
 * isValidHex('0xAf', { prefix: 'required', minLength: 2, maxLength: 2 }); // true
 * isValidHex('0x', { prefix: 'optional' }); // false (no digits)
 * isValidHex('ff\n'); // false (whitespace)
 * ```
 */
export function isValidHex(value: string, options: HexOptions = {}): boolean {
    if (
        typeof value !== 'string' ||
        typeof options !== 'object' ||
        options === null ||
        Array.isArray(options)
    ) {
        return false;
    }

    const { minLength = 1, maxLength = Infinity, prefix = 'forbidden' } = options;

    if (
        !Number.isSafeInteger(minLength) ||
        minLength < 1 ||
        (maxLength !== Infinity && !Number.isSafeInteger(maxLength)) ||
        (prefix !== 'forbidden' && prefix !== 'optional' && prefix !== 'required')
    ) {
        return false;
    }

    const hasPrefix = value.startsWith('0x') || value.startsWith('0X');
    if ((prefix === 'required' && !hasPrefix) || (prefix === 'forbidden' && hasPrefix)) {
        return false;
    }

    const digits = hasPrefix ? value.slice(2) : value;
    return digits.length >= minLength && digits.length <= maxLength && !NON_HEX_DIGIT.test(digits);
}
