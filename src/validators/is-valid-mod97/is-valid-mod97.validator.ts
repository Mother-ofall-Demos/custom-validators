import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
import { mod97 } from '../../utilities/mod-97/mod-97.utility.ts';

const DECIMAL_DIGITS_REGEX = /^[0-9]+$/;

/**
 * Checks a decimal string for a modulo-97 remainder of one using the shared utility.
 *
 * Validates nonempty ASCII digits after trimming before delegating to mod97 and requiring
 * remainder one. Zero and multiples of 97 fail. Leading zeros, arbitrary lengths and values
 * beyond safe-integer precision are supported without whole-number conversion. Interior
 * whitespace, separators, letters, rearrangement and Unicode conversion are unsupported. Callers
 * prepare their scheme's decimal sequence; passing establishes only mathematical consistency.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param input - Complete, already-prepared decimal string to check modulo 97.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidMod97('1'); // true
 * isValidMod97('98'); // true
 * isValidMod97('00098'); // true (leading zeros)
 * isValidMod97('370400440532013000131489'); // true (prepared decimal sequence)
 * isValidMod97('97'); // false (remainder zero)
 * isValidMod97('0'); // false
 * isValidMod97('1a'); // false (invalid character)
 * isValidMod97('98 '); // true (surrounding whitespace is trimmed)
 * isValidMod97(''); // false
 * ```
 */
export function isValidMod97(input: string): boolean {
    const normalizedInput = normalizeString(input);
    if (normalizedInput === null) {
        return false;
    }

    return DECIMAL_DIGITS_REGEX.test(normalizedInput) && mod97(normalizedInput) === 1;
}
