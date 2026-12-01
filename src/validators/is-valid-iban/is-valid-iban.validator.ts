import { IBAN_CODE_LENGTHS } from '../../enums/iban-code-lengths.enum.ts';
import { convertLettersToNumbers } from '../../utilities/convert-letters-to-numbers/convert-letters-to-numbers.utility.ts';
import { mod97 } from '../../utilities/mod-97/mod-97.utility.ts';
import { removeCharacterFromStringUtility } from '../../utilities/remove-character-from-strings/remove-character-from-strings.utility.ts';
import { isValidIbanCountryCode } from '../is-valid-iban-country-code/is-valid-iban-country-code.validator.ts';

/**
 * Checks if the given IBAN (International Bank Account Number) is valid.
 *
 * Removes all ASCII spaces (` `) and hyphens (`-`) before validating and accepts
 * uppercase or lowercase ASCII letters. Other characters, including tabs, newlines,
 * and Unicode digits, return `false`.
 * Requires a supported country code, two check digits, the country's IBAN length,
 * and an alphanumeric account number with a valid checksum. This only checks the
 * format and checksum of the IBAN, not the existence of the bank account itself.
 * Uses the shared letter conversion (A=10 through Z=35) after uppercasing the
 * rearranged identifier, preserving the existing case-insensitive input rules.
 *
 * @param iban - The IBAN string to validate.
 * @returns `true` if the IBAN is valid, `false` otherwise.
 * @throws {TypeError} If a non-string input lacks the required string methods.
 *
 * @example
 * ```ts
 * isValidIban('DE89370400440532013000'); // true
 * isValidIban('DE89370400440532013001'); // false
 * isValidIban('DE89370400440532013000 '); // true (spaces are ignored)
 * isValidIban('DE89370400440532013000\t'); // false (tabs are not ignored)
 * isValidIban('DE89370400440532013000\n'); // false (newlines are not ignored)
 * isValidIban('DE89370400440532013000\u00A0'); // false (non-breaking spaces are not ignored)
 * isValidIban('DE89 3704 0044 0532 0130 00'); // true (spaces are ignored)
 * ```
 */
export function isValidIban(iban: string): boolean {
    const sanitizedIban = removeCharacterFromStringUtility(iban, [' ', '-']);

    // require the IBAN to have at least 4 characters (country code + check digits)
    if (sanitizedIban.length < 4) {
        return false;
    }

    const ibanCode = sanitizedIban.slice(0, 2).toUpperCase();

    // require the IBAN to have a valid country code
    if (!isValidIbanCountryCode(ibanCode)) {
        return false;
    }

    // require the IBAN to have the correct length for the country code
    if (sanitizedIban.length !== IBAN_CODE_LENGTHS[ibanCode as keyof typeof IBAN_CODE_LENGTHS]) {
        return false;
    }

    // require ASCII letters and digits, with exactly two numeric check digits
    if (/[^A-Za-z0-9]/.test(sanitizedIban) || !/^[0-9]{2}$/.test(sanitizedIban.slice(2, 4))) {
        return false;
    }

    // rearrange the IBAN by moving the first four characters to the end and converting letters to numbers
    // using ASCII values (A=10, B=11, ..., Z=35)
    const [fourFirstDigits, restDigits] = [sanitizedIban.slice(0, 4), sanitizedIban.slice(4)];
    const rearrangedIban = convertLettersToNumbers((restDigits + fourFirstDigits).toUpperCase());

    // the result of mod-97 should be 1 for a valid IBAN
    return mod97(rearrangedIban) === 1;
}
