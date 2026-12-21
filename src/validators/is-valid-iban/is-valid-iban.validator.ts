import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
import { IBAN_CODE_LENGTHS } from '../../enums/iban-code-lengths.enum.ts';
import { convertLettersToNumbers } from '../../utilities/convert-letters-to-numbers/convert-letters-to-numbers.utility.ts';
import { mod97 } from '../../utilities/mod-97/mod-97.utility.ts';
import { removeCharacterFromStringUtility } from '../../utilities/remove-character-from-strings/remove-character-from-strings.utility.ts';
import { isValidIbanCountryCode } from '../is-valid-iban-country-code/is-valid-iban-country-code.validator.ts';

/**
 * Checks if the given IBAN (International Bank Account Number) is valid.
 *
 * After trimming, removes every ASCII space and hyphen. Requires ASCII letters in either case, a
 * supported country, its configured length and two numeric check digits. Rearranges the first
 * four characters and expands letters before requiring mod97 remainder one. Leading zeros are
 * preserved without whole-number conversion. Interior tabs, newlines, nonbreaking spaces and
 * Unicode dashes/digits fail. Country-specific account patterns and domestic checksums are not
 * enforced. Does not establish account existence, ownership or usability.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param iban - The IBAN string to validate.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidIban('DE89370400440532013000'); // true
 * isValidIban('DE89370400440532013001'); // false
 * isValidIban('DE89370400440532013000 '); // true (spaces are ignored)
 * isValidIban('DE89370400440532013000\t'); // true (surrounding whitespace is trimmed)
 * isValidIban('DE89370400440532013000\n'); // true (surrounding whitespace is trimmed)
 * isValidIban('DE89370400440532013000\u00A0'); // true (surrounding whitespace is trimmed)
 * isValidIban('DE89 3704 0044 0532 0130 00'); // true (spaces are ignored)
 * ```
 */
export function isValidIban(iban: string): boolean {
    const normalizedIban = normalizeString(iban);
    if (normalizedIban === null) {
        return false;
    }

    const sanitizedIban = removeCharacterFromStringUtility(normalizedIban, [' ', '-']);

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
