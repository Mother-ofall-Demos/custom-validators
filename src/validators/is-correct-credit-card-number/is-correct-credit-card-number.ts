import { removeCharacterFromStringUtility } from '../../utilities/remove-character-from-strings/remove-character-from-strings.utility.ts';

/**
 * Checks whether a string contains exactly 16 ASCII digits with a valid Luhn checksum.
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
 * isCorrectCreditCardNumber('4111111111111111'); // true
 * isCorrectCreditCardNumber('4111 1111 1111 1111'); // true
 * isCorrectCreditCardNumber('5555-5555-5555-4444'); // true
 * isCorrectCreditCardNumber('4111111111111112'); // false
 * isCorrectCreditCardNumber('378282246310005'); // false (15 digits)
 * ```
 */
export function isCorrectCreditCardNumber(cardNumber: string): boolean {
    const sanitizedCardNumber = removeCharacterFromStringUtility(cardNumber, [' ', '-']);

    // Require exactly 16 digits after removing spaces and hyphens.
    if (sanitizedCardNumber.length !== 16) {
        return false;
    }

    const splittedCardNumber = sanitizedCardNumber.split('');

    // Require ASCII digits without coercing other characters to numbers.
    for (const char of splittedCardNumber) {
        if (!/^[0-9]$/.test(char)) {
            return false;
        }
    }

    // reverse the card number for Luhn algorithm processing
    const reversedCardNumber = splittedCardNumber.reverse();

    let sum = 0;
    for (let i = 0; i < reversedCardNumber.length; i++) {
        let localSum = 0;
        const digit = Number(reversedCardNumber[i]);

        if (i % 2 === 0) {
            localSum = digit;
        } else {
            localSum = digit * 2;
            if (localSum > 9) {
                localSum -= 9;
            }
        }

        sum += localSum;
    }

    // check if the sum is divisible by 10
    return sum % 10 === 0;
}
