import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
import { removeCharacterFromStringUtility } from '../../utilities/remove-character-from-strings/remove-character-from-strings.utility.ts';
import { luhnChecksum } from '../../utilities/luhn/luhn.utility.ts';

/**
 * Checks exactly 16 ASCII digits using the shared decimal Luhn checksum.
 *
 * After trimming, removes every ASCII space and hyphen and requires exactly sixteen ASCII
 * decimal digits with a matching Luhn checksum. Leading zeros and sixteen zeros are supported.
 * Interior tabs, newlines, nonbreaking spaces and Unicode dashes or digits fail. Other digit
 * counts fail even with a valid checksum. Does not check brand, issuance, expiry, ownership or
 * usability.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param cardNumber - The card number, optionally separated by spaces or hyphens.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidCreditCardNumber('4111111111111111'); // true
 * isValidCreditCardNumber('4111 1111 1111 1111'); // true
 * isValidCreditCardNumber('5555-5555-5555-4444'); // true
 * isValidCreditCardNumber('4111111111111112'); // false
 * isValidCreditCardNumber('378282246310005'); // false (15 digits)
 * ```
 */
export function isValidCreditCardNumber(cardNumber: string): boolean {
    const normalizedCardNumber = normalizeString(cardNumber);
    if (normalizedCardNumber === null) {
        return false;
    }

    const sanitizedCardNumber = removeCharacterFromStringUtility(normalizedCardNumber, [' ', '-']);

    // Require exactly 16 digits after removing spaces and hyphens.
    if (sanitizedCardNumber.length !== 16) {
        return false;
    }

    return luhnChecksum(sanitizedCardNumber) === 0;
}
