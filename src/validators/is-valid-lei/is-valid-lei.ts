import { convertLettersToNumbers } from '../../utilities/convert-letters-to-numbers/convert-letters-to-numbers.utility.ts';
import { mod97 } from '../../utilities/mod-97/mod-97.utility.ts';

const LEI_LENGTH = 20;
const LEI_REGEX = /^[A-Z0-9]{18}[0-9]{2}$/;

/**
 * Checks a Legal Entity Identifier's implemented format and modulo-97 checksum.
 *
 * Requires exactly 20 characters: 18 uppercase ASCII letters or digits followed
 * by two ASCII digits. The format check precedes uppercasing, so lowercase is
 * rejected. Does not trim whitespace, remove separators, or normalize Unicode.
 * Leading zeros are preserved.
 *
 * Letters expand to decimal values A=10 through Z=35. The complete expanded
 * identifier, without rearranging its characters, must have a remainder of one
 * modulo 97. The shared utility processes digit chunks to preserve precision.
 *
 * This checks format and the checksum remainder, not issuer-prefix allocation,
 * reserved-position rules, registration, legal-entity existence, or current status.
 * Input must be a string; runtime type validation is not performed.
 *
 * @param lei - Complete 20-character uppercase LEI including its final two check digits.
 * @returns `true` if the required format and modulo-97 remainder pass; otherwise, `false`.
 * @throws {TypeError} If a non-string input causes access to required properties
 * or string methods to fail at runtime, such as null or undefined.
 *
 * @example
 * ```ts
 * isValidLei('506700GE1G29325QX363'); // true
 * isValidLei('506700GE1G29325QX364'); // false (checksum)
 * isValidLei('506700ge1g29325qx363'); // false (lowercase is rejected)
 * isValidLei(' 506700GE1G29325QX363 '); // false (whitespace is not removed)
 * isValidLei('506700GE1G29325QX36'); // false (19 characters)
 * isValidLei('506700GE1G29325QX36A'); // false (check digits must be numeric)
 * isValidLei('00000000000000000001'); // true (synthetic checksum example)
 * isValidLei('00000000000000000000'); // false (remainder is zero)
 * isValidLei(''); // false
 * ```
 */
export function isValidLei(lei: string): boolean {
    // check the length of the LEI number
    if (lei.length !== LEI_LENGTH) {
        return false;
    }

    // check that the LEI number matches the required pattern
    if (!LEI_REGEX.test(lei)) {
        return false;
    }

    // make all characters uppercase before final validation and
    // and make all the ALPHABETIC characters to numbers (ASCII)
    const uppercaseLei = convertLettersToNumbers(lei.toUpperCase());

    // the mod97 should be equal to 1 for a valid LEI
    return mod97(uppercaseLei) === 1;
}
