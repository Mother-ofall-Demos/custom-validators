import { IBAN_CODE_LENGTHS } from '../../enums/iban-code-lengths.type.ts';

/**
 * Checks whether an IBAN country code is present in `IBAN_CODE_LENGTHS`.
 *
 * Expects a two-letter uppercase ASCII country code. The lookup is case-sensitive
 * and does not trim whitespace or remove separators. It uses the `in` operator,
 * so inherited property names such as `toString` also return `true`; the
 * two-letter format is a caller precondition rather than a validated constraint.
 * This does not validate a complete IBAN's length, checksum, or account existence.
 *
 * @param countryCode - The uppercase IBAN country code to look up.
 * @returns `true` if the string names an own or inherited property of
 * `IBAN_CODE_LENGTHS`; otherwise, `false`.
 *
 * @example
 * ```ts
 * isValidIbanCountryCode('DE'); // true
 * isValidIbanCountryCode('GB'); // true
 * isValidIbanCountryCode('de'); // false (case-sensitive)
 * isValidIbanCountryCode(' DE '); // false (whitespace is not removed)
 * isValidIbanCountryCode('ZZ'); // false (unsupported code)
 * isValidIbanCountryCode(''); // false
 * isValidIbanCountryCode('toString'); // true (inherited property)
 * ```
 */
export function isValidIbanCountryCode(countryCode: string): boolean {
    return countryCode in IBAN_CODE_LENGTHS;
}
