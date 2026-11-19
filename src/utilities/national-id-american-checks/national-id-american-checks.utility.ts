import { luhnChecksum } from '../luhn/luhn.utility.ts';
import { isValidDateParts } from '../is-valid-date-parts/is-valid-date-parts.utility.ts';
import { weightedModulus } from '../weighted-modulus/weighted-modulus.utility.ts';

/**
 * Checks Brazil's CPF, now the CIN identifier, using both MOD 11 check digits.
 * Expects eleven format-checked digits; repeated identical digits are reserved.
 * @param value - Eleven ASCII CPF digits without punctuation.
 * @returns Whether both control digits pass and the value is not a repeated digit.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * brazilianNationalIdChecks('12345678909'); // true
 * brazilianNationalIdChecks('12345678900'); // false
 * ```
 */
export function brazilianNationalIdChecks(value: string): boolean {
    if (/^([0-9])\1{10}$/.test(value)) return false;
    const first =
        ((weightedModulus(value.slice(0, 9), [10, 9, 8, 7, 6, 5, 4, 3, 2], 11) * 10) % 11) % 10;
    const second =
        ((weightedModulus(value.slice(0, 10), [11, 10, 9, 8, 7, 6, 5, 4, 3, 2], 11) * 10) % 11) %
        10;
    return first === Number(value.charAt(9)) && second === Number(value.charAt(10));
}

/**
 * Checks a Chilean RUN's MOD 11 control, with exact display grouping checked by caller.
 * @param value - Up to eight payload digits and numeric/K control, optionally dotted/hyphenated.
 * @returns Whether a nonzero payload matches the control; does not distinguish legal entities.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * chileanNationalIdChecks('12.345.678-5'); // true
 * chileanNationalIdChecks('12.345.678-6'); // false
 * ```
 */
export function chileanNationalIdChecks(value: string): boolean {
    const digits = value.replace(/[.-]/g, '');
    const payload = digits.slice(0, -1).padStart(8, '0');
    return (
        /[1-9]/.test(payload) &&
        '0K987654321'.charAt(weightedModulus(payload, [3, 2, 7, 6, 5, 4, 3, 2], 11)) ===
            digits.slice(-1)
    );
}

/**
 * Checks Mexico's format-checked CURP date and numeric control character.
 * The homonym character distinguishes nineteenth/twentieth-century (digit) and
 * twenty-first-century (letter) years. Name correspondence cannot be checked offline.
 * @param value - Eighteen uppercase ASCII characters, including the final check digit.
 * @returns Whether the date and weighted MOD 10 control match.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * mexicanNationalIdChecks('GODE561231HDFRRN00'); // true
 * mexicanNationalIdChecks('GODE561231HDFRRN01'); // false
 * ```
 */
export function mexicanNationalIdChecks(value: string): boolean {
    const century = /[0-9]/.test(value.charAt(16)) ? 1900 : 2000;
    return (
        isValidDateParts(
            century + Number(value.slice(4, 6)),
            Number(value.slice(6, 8)),
            Number(value.slice(8, 10))
        ) &&
        (10 -
            weightedModulus(
                value.slice(0, 17),
                [18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2],
                10,
                { alphabet: '0123456789ABCDEFGHIJKLMNÑOPQRSTUVWXYZ' }
            )) %
            10 ===
            Number(value.charAt(17))
    );
}

/**
 * Checks a format-checked Ecuadorian personal cédula's MOD 10 control.
 * Province and third-digit restrictions are enforced by the country profile.
 * @param value - Ten ASCII digits including the final check digit.
 * @returns Whether the Luhn checksum passes; does not validate RUC entities.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * ecuadorianNationalIdChecks('1710034065'); // true
 * ecuadorianNationalIdChecks('1710034066'); // false
 * ```
 */
export function ecuadorianNationalIdChecks(value: string): boolean {
    return luhnChecksum(value) === 0;
}

/**
 * Checks Uruguay's cédula control using the published weighted MOD 10 sum.
 * Missing leading zeros are restored for arithmetic; exact punctuation is checked
 * by the calling profile. A zero placeholder is rejected.
 * @param value - Six/seven payload digits and control, optionally dotted/hyphenated.
 * @returns Whether the nonzero payload and final control match.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * uruguayanNationalIdChecks('1.234.567-2'); // true
 * uruguayanNationalIdChecks('1.234.567-3'); // false
 * ```
 */
export function uruguayanNationalIdChecks(value: string): boolean {
    const digits = value.replace(/[.-]/g, '');
    const payload = digits.slice(0, -1).padStart(7, '0');
    return (
        /[1-9]/.test(payload) &&
        (10 - weightedModulus(payload, [2, 9, 8, 7, 6, 3, 4], 10)) % 10 === Number(digits.slice(-1))
    );
}
