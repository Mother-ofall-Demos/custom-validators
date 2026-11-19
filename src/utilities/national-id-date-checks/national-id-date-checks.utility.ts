import { isValidDateParts } from '../is-valid-date-parts/is-valid-date-parts.utility.ts';

/**
 * Checks a format-checked identifier's leading YYMMDD calendar date.
 * Uses a possible 2000–2099 date; no clock-dependent century or age inference.
 * @param value - Identifier starting with six ASCII date digits.
 * @returns Whether that possible date exists; ignores the remaining characters.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * shortYearFirstDateChecks('90010101'); // true
 * shortYearFirstDateChecks('90023101'); // false
 * ```
 */
export function shortYearFirstDateChecks(value: string): boolean {
    return isValidDateParts(
        2000 + Number(value.slice(0, 2)),
        Number(value.slice(2, 4)),
        Number(value.slice(4, 6))
    );
}

/**
 * Checks a format-checked identifier's leading DDMMYY calendar date.
 * Uses a possible 2000–2099 date without inferring the holder's century or age.
 * @param value - Identifier starting with six ASCII date digits.
 * @returns Whether that possible date exists; ignores the remaining characters.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * shortDayFirstDateChecks('010190-123'); // true
 * shortDayFirstDateChecks('310290-123'); // false
 * ```
 */
export function shortDayFirstDateChecks(value: string): boolean {
    return isValidDateParts(
        2000 + Number(value.slice(4, 6)),
        Number(value.slice(2, 4)),
        Number(value.slice(0, 2))
    );
}

/**
 * Checks a format-checked identifier's leading YYYYMMDD calendar date.
 * Does not consult the current date or validate trailing allocation digits.
 * @param value - Identifier starting with eight ASCII date digits.
 * @returns Whether the encoded Gregorian date exists.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * fullYearFirstDateChecks('19900101001'); // true
 * fullYearFirstDateChecks('19900231001'); // false
 * ```
 */
export function fullYearFirstDateChecks(value: string): boolean {
    return isValidDateParts(
        Number(value.slice(0, 4)),
        Number(value.slice(4, 6)),
        Number(value.slice(6, 8))
    );
}

/**
 * Checks Djibouti's format-checked NNI date, including foreign-resident day offset.
 * The statute's two control positions are not treated as an ordinary Luhn digit.
 * @param value - Twelve digits starting with sex 1/2 and DDMMYY date.
 * @returns Whether a possible birth date exists; does not verify NNI controls.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * djiboutianNationalIdChecks('101019012345'); // true
 * djiboutianNationalIdChecks('131029012345'); // false
 * ```
 */
export function djiboutianNationalIdChecks(value: string): boolean {
    const encodedDay = Number(value.slice(1, 3));
    return isValidDateParts(
        2000 + Number(value.slice(5, 7)),
        Number(value.slice(3, 5)),
        encodedDay > 40 ? encodedDay - 40 : encodedDay
    );
}

/**
 * Checks the encoded full birth date in Senegal's national identity-card number.
 * The caller checks seventeen digits, including sex and the leading region field.
 * @param value - Format-checked card number with YYYYMMDD at positions 4–11.
 * @returns Whether the Gregorian date exists; does not verify the final control.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * senegaleseNationalIdChecks('10119900101000010'); // true
 * senegaleseNationalIdChecks('10119900231000010'); // false
 * ```
 */
export function senegaleseNationalIdChecks(value: string): boolean {
    return fullYearFirstDateChecks(value.slice(3));
}

/**
 * Checks the dated Sint Maarten identity-number profiles after format checking.
 * The legacy form starts YYMMDD; the published current statutory form starts
 * YYYYMMDD. The country profile enforces the following island and sequence fields.
 * @param value - Eight-digit legacy or twelve-digit current personal number.
 * @returns Whether the supported encoded date exists, without an issuance check.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * sintMaartenNationalIdChecks('199001017001'); // true
 * sintMaartenNationalIdChecks('199002317001'); // false
 * ```
 */
export function sintMaartenNationalIdChecks(value: string): boolean {
    return value.length === 8 ? shortYearFirstDateChecks(value) : fullYearFirstDateChecks(value);
}

/**
 * Checks the birth year in São Tomé and Príncipe's civil-register personal PIN.
 * No month/day is encoded, and this PIN is distinct from the identity-card serial.
 * @param value - Eleven format-checked ASCII digits beginning with YYYY.
 * @returns Whether the year is a positive Gregorian year; no current-date cutoff.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * saoTomeNationalIdChecks('19900000001'); // true
 * saoTomeNationalIdChecks('00000000001'); // false
 * ```
 */
export function saoTomeNationalIdChecks(value: string): boolean {
    return isValidDateParts(Number(value.slice(0, 4)), 1, 1);
}
