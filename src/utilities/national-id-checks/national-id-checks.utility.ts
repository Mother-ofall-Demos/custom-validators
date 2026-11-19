import { iso7064Mod11_10 } from '../iso-7064-mod-11-10/iso-7064-mod-11-10.utility.ts';
import { isValidDateParts } from '../is-valid-date-parts/is-valid-date-parts.utility.ts';
import { weightedModulus } from '../weighted-modulus/weighted-modulus.utility.ts';

const SPANISH_LETTERS = 'TRWAGMYFPDXBNJZSQVHLCKE';
const PESEL_WEIGHTS = [1, 3, 7, 9, 1, 3, 7, 9, 1, 3];
const EMSO_WEIGHTS = [7, 6, 5, 4, 3, 2, 7, 6, 5, 4, 3, 2];

/**
 * Checks Spanish DNI and current or ten-character legacy NIE numbers.
 * Requires uppercase ASCII and no whitespace; this does not check issuance.
 * @param value - Complete DNI or NIE, including its control letter.
 * @returns Whether the format and modulo-23 control character pass.
 * @throws {TypeError} If a non-string runtime input lacks required string methods or iteration support.
 * @example
 * ```ts
 * isSpanishNationalId('12345678Z'); // true
 * isSpanishNationalId('12345678A'); // false
 * ```
 */
export function isSpanishNationalId(value: string): boolean {
    if (!/^(?:[0-9]{8}|[XYZ][0-9]{7}|X[01][0-9]{7})[A-Z]$/.test(value)) return false;
    const payload = value.slice(0, -1);
    const digits = /^[XYZ]/.test(payload)
        ? payload.length === 9
            ? payload.slice(1)
            : String('XYZ'.indexOf(payload.charAt(0))) + payload.slice(1)
        : payload;
    return SPANISH_LETTERS.charAt(Number(digits) % 23) === value.slice(-1);
}

/**
 * Checks Croatia's personal identification number (OIB), also used for entities.
 * Requires eleven ASCII digits and performs no normalization or registry lookup.
 * @param value - Complete OIB including the control digit.
 * @returns Whether the structure and ISO 7064 MOD 11,10 checksum pass.
 * @throws {TypeError} If a non-string runtime input lacks required string methods or iteration support.
 * @example
 * ```ts
 * isCroatianNationalId('12345678903'); // true
 * isCroatianNationalId('12345678904'); // false
 * ```
 */
export function isCroatianNationalId(value: string): boolean {
    return /^[0-9]{11}$/.test(value) && iso7064Mod11_10(value) === 1;
}

/**
 * Checks a Turkish citizen identification number, without normalization.
 * Requires eleven ASCII digits, a nonzero first digit, and two check digits.
 * @param value - Complete T.C. identity number.
 * @returns Whether the format and both weighted checks pass, not whether it was issued.
 * @throws {TypeError} If a non-string runtime input lacks required string methods or iteration support.
 * @example
 * ```ts
 * isTurkishNationalId('12345678950'); // true
 * isTurkishNationalId('12345678951'); // false
 * ```
 */
export function isTurkishNationalId(value: string): boolean {
    if (value.length !== 11 || !/^[1-9][0-9]{10}$/.test(value)) return false;
    const tenth = weightedModulus(value.slice(0, 9), [7, -1, 7, -1, 7, -1, 7, -1, 7], 10);
    const eleventh = weightedModulus(value.slice(0, 10), [1, 1, 1, 1, 1, 1, 1, 1, 1, 1], 10);
    return tenth === Number(value.charAt(9)) && eleventh === Number(value.charAt(10));
}

/**
 * Checks Poland's PESEL including its encoded Gregorian date and checksum.
 * Requires eleven ASCII digits without separators or normalization.
 * @param value - Complete PESEL number.
 * @returns Whether the date, encoded century, structure, and check digit pass.
 * @throws {TypeError} If a non-string runtime input lacks required string methods or iteration support.
 * @example
 * ```ts
 * isPolishNationalId('02070803628'); // true
 * isPolishNationalId('02070803629'); // false
 * ```
 */
export function isPolishNationalId(value: string): boolean {
    if (value.length !== 11 || !/^[0-9]{11}$/.test(value)) return false;
    const encodedMonth = Number(value.slice(2, 4));
    const centuryIndex = Math.floor(encodedMonth / 20);
    const century = [1900, 2000, 2100, 2200, 1800][centuryIndex];
    const month = encodedMonth % 20;
    if (
        century === undefined ||
        !isValidDateParts(century + Number(value.slice(0, 2)), month, Number(value.slice(4, 6)))
    )
        return false;
    return (
        (10 - weightedModulus(value.slice(0, 10), PESEL_WEIGHTS, 10)) % 10 ===
        Number(value.charAt(10))
    );
}

/**
 * Checks Slovenia's current 50–59 register EMŠO profile and encoded date.
 * The three-digit year is tested in both 1000–1999 and 2000–2999, without
 * guessing a century from the current date. Earlier register codes are unsupported.
 * @param value - Complete 13-digit ASCII EMŠO without separators.
 * @returns Whether the implemented structure, possible date, and check digit pass.
 * @throws {TypeError} If a non-string runtime input lacks required string methods or iteration support.
 * @example
 * ```ts
 * isSlovenianNationalId('0101000500004'); // true
 * isSlovenianNationalId('0101000500007'); // false
 * ```
 */
export function isSlovenianNationalId(value: string): boolean {
    if (value.length !== 13 || !/^[0-9]{7}5[0-9][0-9]{4}$/.test(value)) return false;
    return jmbgNationalIdChecks(value);
}

/**
 * Checks the common JMBG/EMŠO date and MOD 11 calculation, without country inference.
 * Requires thirteen ASCII digits and a country-appropriate registration code.
 * Dates are possible in 1000–1999 or 2000–2999; no current-year inference is used.
 * @param value - Format-checked complete personal number.
 * @returns Whether a possible date and the representable control digit match.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * jmbgNationalIdChecks('0101000500004'); // true
 * jmbgNationalIdChecks('0101000500007'); // false
 * ```
 */
export function jmbgNationalIdChecks(value: string): boolean {
    const day = Number(value.slice(0, 2));
    const month = Number(value.slice(2, 4));
    const year = Number(value.slice(4, 7));
    if (!isValidDateParts(1000 + year, month, day) && !isValidDateParts(2000 + year, month, day))
        return false;
    const remainder = weightedModulus(value.slice(0, 12), EMSO_WEIGHTS, 11);
    return remainder !== 1 && (11 - remainder) % 11 === Number(value.charAt(12));
}
