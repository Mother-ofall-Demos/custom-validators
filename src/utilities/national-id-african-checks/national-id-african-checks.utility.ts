import { isValidDateParts } from '../is-valid-date-parts/is-valid-date-parts.utility.ts';
import { luhnChecksum } from '../luhn/luhn.utility.ts';

/**
 * Checks South African ID dates and Luhn after the caller checks the 13-digit format.
 * Uses a possible 2000–2099 calendar date for YY, without guessing a birth century.
 * Citizenship is restricted by the caller's format to 0 or 1. Historical position
 * twelve values are retained; this does not check citizenship or registration.
 * @param value - Thirteen ASCII identity-number digits.
 * @returns Whether the possible birth date and Luhn checksum pass.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * southAfricanNationalIdChecks('8801235111088'); // true
 * southAfricanNationalIdChecks('8801235111089'); // false
 * ```
 */
export function southAfricanNationalIdChecks(value: string): boolean {
    return (
        isValidDateParts(
            2000 + Number(value.slice(0, 2)),
            Number(value.slice(2, 4)),
            Number(value.slice(4, 6))
        ) && luhnChecksum(value) === 0
    );
}

/**
 * Checks the encoded Gregorian date in an Egyptian national identity number.
 * The caller checks fourteen digits with century marker 2 or 3. Governorate
 * allocations and the unverified final control algorithm are not verified.
 * @param value - Format-checked Egyptian national number.
 * @returns Whether its century and YYMMDD describe an existing date.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * egyptianNationalIdChecks('29001010112345'); // true
 * egyptianNationalIdChecks('29002310112345'); // false
 * ```
 */
export function egyptianNationalIdChecks(value: string): boolean {
    return isValidDateParts(
        1700 + Number(value.charAt(0)) * 100 + Number(value.slice(1, 3)),
        Number(value.slice(3, 5)),
        Number(value.slice(5, 7))
    );
}
