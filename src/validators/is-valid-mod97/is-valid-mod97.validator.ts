import { mod97 } from '../../utilities/mod-97/mod-97.utility.ts';

const DECIMAL_DIGITS_REGEX = /^[0-9]+$/;

/**
 * Checks a decimal string for a modulo-97 remainder of one using the shared utility.
 *
 * Requires nonempty ASCII digits and accepts exactly remainder 1, matching the
 * library's IBAN and LEI checksum checks. A single 1 passes; zero, all-zero strings
 * and multiples of 97 fail. No identifier length or check-digit width is imposed.
 * Leading zeros are preserved, without whole-number conversion or safe-integer limits.
 *
 * Validates characters before calling mod97, whose input contract expects digits.
 * Does not trim whitespace, remove separators, convert letters or Unicode digits,
 * rearrange an identifier, coerce runtime inputs or change the original string.
 * Callers must supply the decimal sequence in the order required by their scheme.
 * Passing checks only mathematical consistency, not structure, issuance or usability.
 *
 * @param input - Complete, already-prepared decimal string to check modulo 97.
 * @returns True for a nonempty ASCII digit string with remainder 1; otherwise,
 * false, including for unsupported characters and non-string runtime inputs.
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
 * isValidMod97('98 '); // false (no trimming)
 * isValidMod97(''); // false
 * ```
 */
export function isValidMod97(input: string): boolean {
    return typeof input === 'string' && DECIMAL_DIGITS_REGEX.test(input) && mod97(input) === 1;
}
