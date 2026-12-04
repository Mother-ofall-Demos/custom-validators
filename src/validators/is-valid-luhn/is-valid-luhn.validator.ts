import { luhnChecksum } from '../../utilities/luhn/luhn.utility.ts';

/**
 * Checks a nonempty ASCII decimal string using the shared Luhn checksum.
 *
 * The input includes its final check digit. The rightmost digit has weight one,
 * then weights alternate two and one; doubled products have their decimal digits
 * summed. Delegates to luhnChecksum with its default decimal alphabet and accepts
 * exactly a zero remainder. Invalid utility inputs produce NaN and return false.
 *
 * No identifier length, prefix or issuance rules are imposed. A single zero and
 * all-zero strings pass. Does not trim whitespace, remove spaces/hyphens, convert
 * Unicode digits, coerce runtime inputs or change the original string. Leading
 * zeros are preserved, without whole-number conversion or safe-integer limits.
 * Passing checks mathematical consistency, not issuance, ownership or usability.
 *
 * @param input - Complete nonempty ASCII digit string including its check digit.
 * @returns True when the decimal Luhn checksum is zero; otherwise, false,
 * including for empty strings, unsupported characters and non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidLuhn('79927398713'); // true
 * isValidLuhn('378282246310005'); // true (no fixed digit count)
 * isValidLuhn('00079927398713'); // true (leading zeros)
 * isValidLuhn('0'); // true (single zero)
 * isValidLuhn('0000'); // true (synthetic checksum example)
 * isValidLuhn('79927398714'); // false (checksum)
 * isValidLuhn('7992 7398 713'); // false (spaces are not removed)
 * isValidLuhn('7992739871a'); // false (nondecimal character)
 * isValidLuhn(''); // false
 * ```
 */
export function isValidLuhn(input: string): boolean {
    return typeof input === 'string' && luhnChecksum(input) === 0;
}
