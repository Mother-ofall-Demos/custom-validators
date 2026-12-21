import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
import { convertLettersToNumbers } from '../../utilities/convert-letters-to-numbers/convert-letters-to-numbers.utility.ts';

const CUSIP_LENGTH = 9;
const CUSIP_FORMAT_REGEX = /^[A-Z0-9]{8}[0-9]$/;

/**
 * Checks a CUSIP security identifier's implemented format and checksum.
 *
 * Requires eight uppercase ASCII letters or digits followed by a decimal control digit, nine
 * characters total after trimming. Uses the CUSIP alternating 1/2 weighted digit sum modulo ten.
 * Leading zeros are preserved. Lowercase, interior separators and special payload characters *,
 * @ and # are unsupported. Does not check allocation, issuance or security existence.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param cusip - Complete nine-character CUSIP including its numeric check digit.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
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
    const normalizedCusip = normalizeString(cusip);
    if (normalizedCusip === null) {
        return false;
    }

    // check the length of the CUSIP string
    if (normalizedCusip.length !== CUSIP_LENGTH || !CUSIP_FORMAT_REGEX.test(normalizedCusip)) {
        return false;
    }

    const checkDigit = Number(normalizedCusip.charAt(CUSIP_LENGTH - 1));

    let sum = 0;
    for (let i = 0; i < CUSIP_LENGTH - 1; i++) {
        const character = normalizedCusip.charAt(i);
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
