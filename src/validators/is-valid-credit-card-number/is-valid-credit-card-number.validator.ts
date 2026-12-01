import { removeCharacterFromStringUtility } from '../../utilities/remove-character-from-strings/remove-character-from-strings.utility.ts';
import { luhnChecksum } from '../../utilities/luhn/luhn.utility.ts';

/**
 * Checks exactly 16 ASCII digits using the shared decimal Luhn checksum.
 *
 * Removes all ASCII spaces (` `) and hyphens (`-`) before validating. Other
 * characters, including tabs, newlines, and Unicode digits, return `false`.
 * Card numbers with any other digit count return `false`, even if their checksum
 * is valid. This only checks the format and checksum; it does not verify that a
 * card was issued or is usable. An all-zero 16-digit string passes the checksum.
 *
 * @param cardNumber - The card number, optionally separated by spaces or hyphens.
 * @returns `true` if the sanitized number has 16 digits and passes the Luhn check;
 * otherwise, `false`.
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
    const sanitizedCardNumber = removeCharacterFromStringUtility(cardNumber, [' ', '-']);

    // Require exactly 16 digits after removing spaces and hyphens.
    if (sanitizedCardNumber.length !== 16) {
        return false;
    }

    return luhnChecksum(sanitizedCardNumber) === 0;
}
