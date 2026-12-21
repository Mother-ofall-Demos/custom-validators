import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
import type { HexOptions } from '../../types/hex-options.type.ts';

const NON_HEX_DIGIT = /[^0-9A-Fa-f]/;

/**
 * Checks a hexadecimal string against digit length bounds and a prefix policy.
 *
 * Requires nonempty ASCII hexadecimal digits in either case after trimming. The prefix option
 * defaults to forbidden and permits optional or required for one leading 0x or 0X. Inclusive
 * minLength/maxLength count digits, including leading zeros and excluding the prefix; defaults
 * are 1 and Infinity. Finite limits must be positive safe integers; reversed bounds fail. Odd
 * and even lengths are supported. Signs, separators, #, interior whitespace and Unicode digits
 * fail. Malformed options and null/array/non-object options fail; getter errors propagate. No
 * numeric conversion or decoding occurs.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param value - Candidate hexadecimal string.
 * @param options - Optional digit bounds and prefix policy. Omitted or undefined fields use
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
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
 * isValidHex('ff\n'); // true (surrounding whitespace is trimmed)
 * ```
 */
export function isValidHex(value: string, options: HexOptions = {}): boolean {
    const normalizedValue = normalizeString(value);
    if (normalizedValue === null) {
        return false;
    }

    if (typeof options !== 'object' || options === null || Array.isArray(options)) {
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

    const hasPrefix = normalizedValue.startsWith('0x') || normalizedValue.startsWith('0X');
    if ((prefix === 'required' && !hasPrefix) || (prefix === 'forbidden' && hasPrefix)) {
        return false;
    }

    const digits = hasPrefix ? normalizedValue.slice(2) : normalizedValue;
    return digits.length >= minLength && digits.length <= maxLength && !NON_HEX_DIGIT.test(digits);
}
