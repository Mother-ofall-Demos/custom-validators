import { convertLettersToNumbers } from '../../utilities/convert-letters-to-numbers/convert-letters-to-numbers.utility.ts';

const CUSIP_LENGTH = 9;
const CUSIP_FORMAT_REGEX = /^[A-Z0-9]{8}[0-9]$/;

/**
 * Checks a CUSIP security identifier's implemented format and checksum.
 *
 * Requires eight uppercase ASCII letters or digits followed by one ASCII check
 * digit. Does not trim whitespace, remove separators, or convert lowercase.
 * Leading zeros are preserved; an all-zero identifier passes the checksum.
 * Letters map to values A=10 through Z=35. Values at positions 2, 4, 6 and 8
 * are doubled, then each product's decimal digits are summed. The final digit
 * must make the total divisible by ten.
 *
 * Special payload characters such as *, @ and # are not supported. This checks
 * structure and mathematical consistency, not issuer/issue assignment, security
 * existence, or issuance. Input must be a string; runtime type validation is
 * not performed.
 *
 * @param cusip - Complete nine-character CUSIP including its numeric check digit.
 * @returns `true` if the implemented structure and checksum pass; otherwise, `false`.
 * @throws {TypeError} If a non-string input causes access to required string
 * properties or methods to fail at runtime.
 *
 * @example
 * ```ts
 * isValidCusip('037833100'); // true
 * isValidCusip('17275R102'); // true
 * isValidCusip('037833101'); // false (checksum)
 * isValidCusip('03783310 '); // false (whitespace is not a digit)
 * isValidCusip('17275r102'); // false (no case conversion)
 * isValidCusip('000000000'); // true (synthetic checksum example)
 * isValidCusip(''); // false
 * ```
 */
export function isValidCusip(cusip: string): boolean {
    // check the length of the CUSIP string
    if (cusip.length !== CUSIP_LENGTH || !CUSIP_FORMAT_REGEX.test(cusip)) {
        return false;
    }

    const checkDigit = Number(cusip.charAt(CUSIP_LENGTH - 1));

    let sum = 0;
    for (let i = 0; i < CUSIP_LENGTH - 1; i++) {
        const character = cusip.charAt(i);
        let value = Number(convertLettersToNumbers(character));

        // if the position is odd, then multiply the value by 2
        if (i % 2 === 1) {
            value *= 2;
        }

        // if the value is greater than 9, split it into digits and add to the sum
        sum += Math.floor(value / 10) + (value % 10);
    }

    // calculate the check digit from the sum
    const calculatedCheckDigit = (10 - (sum % 10)) % 10;

    // compare the calculated check digit with the provided one
    return checkDigit === calculatedCheckDigit;
}
