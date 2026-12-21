import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
import { IBAN_CODE_LENGTHS } from '../../enums/iban-code-lengths.enum.ts';

/**
 * Checks whether an IBAN country code is present in `IBAN_CODE_LENGTHS`.
 *
 * Performs the existing case-sensitive in lookup in IBAN_CODE_LENGTHS after trimming. Callers
 * should supply two uppercase ASCII letters; the function does not enforce that format.
 * Inherited property names such as toString and constructor still return true. Does not validate
 * a complete IBAN or establish account existence.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param countryCode - The uppercase IBAN country code to look up.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidIbanCountryCode('DE'); // true
 * isValidIbanCountryCode('GB'); // true
 * isValidIbanCountryCode('de'); // false (case-sensitive)
 * isValidIbanCountryCode(' DE '); // true (surrounding whitespace is trimmed)
 * isValidIbanCountryCode('ZZ'); // false (unsupported code)
 * isValidIbanCountryCode(''); // false
 * isValidIbanCountryCode('toString'); // true (inherited property)
 * ```
 */
export function isValidIbanCountryCode(countryCode: string): boolean {
    const normalizedCountryCode = normalizeString(countryCode);
    if (normalizedCountryCode === null) {
        return false;
    }

    return normalizedCountryCode in IBAN_CODE_LENGTHS;
}
