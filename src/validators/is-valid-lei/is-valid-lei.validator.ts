import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
import { convertLettersToNumbers } from '../../utilities/convert-letters-to-numbers/convert-letters-to-numbers.utility.ts';
import { mod97 } from '../../utilities/mod-97/mod-97.utility.ts';

const LEI_LENGTH = 20;
const LEI_REGEX = /^[A-Z0-9]{18}[0-9]{2}$/;

/**
 * Checks a Legal Entity Identifier's implemented format and modulo-97 checksum.
 *
 * Requires twenty characters after trimming: eighteen uppercase ASCII letters/digits and two
 * decimal control digits. Expands letters A=10 through Z=35 and requires mod97 remainder one.
 * Leading zeros are preserved without whole-number conversion. Lowercase, interior whitespace
 * and separators fail. Does not verify allocation, registration, status or entity existence.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param lei - Complete 20-character uppercase LEI including its final two check digits.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidLei('506700GE1G29325QX363'); // true
 * isValidLei('506700GE1G29325QX364'); // false (checksum)
 * isValidLei('506700ge1g29325qx363'); // false (lowercase is rejected)
 * isValidLei(' 506700GE1G29325QX363 '); // true (surrounding whitespace is trimmed)
 * isValidLei('506700GE1G29325QX36'); // false (19 characters)
 * isValidLei('506700GE1G29325QX36A'); // false (check digits must be numeric)
 * isValidLei('00000000000000000001'); // true (synthetic checksum example)
 * isValidLei('00000000000000000000'); // false (remainder is zero)
 * isValidLei(''); // false
 * ```
 */
export function isValidLei(lei: string): boolean {
    const normalizedLei = normalizeString(lei);
    if (normalizedLei === null) {
        return false;
    }

    // check the length of the LEI number
    if (normalizedLei.length !== LEI_LENGTH) {
        return false;
    }

    // check that the LEI number matches the required pattern
    if (!LEI_REGEX.test(normalizedLei)) {
        return false;
    }

    // make all characters uppercase before final validation and
    // and make all the ALPHABETIC characters to numbers (ASCII)
    const uppercaseLei = convertLettersToNumbers(normalizedLei.toUpperCase());

    // the mod97 should be equal to 1 for a valid LEI
    return mod97(uppercaseLei) === 1;
}
