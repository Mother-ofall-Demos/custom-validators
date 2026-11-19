import { luhnChecksum } from '../luhn/luhn.utility.ts';
import { isValidDateParts } from '../is-valid-date-parts/is-valid-date-parts.utility.ts';
import { verhoeffChecksum } from '../verhoeff/verhoeff.utility.ts';
import { weightedModulus } from '../weighted-modulus/weighted-modulus.utility.ts';

/**
 * Checks an Aadhaar's Verhoeff digit after the caller checks its twelve-digit format.
 * @param value - Twelve ASCII digits starting with 2–9.
 * @returns Whether the Verhoeff checksum matches; no identity or citizenship check.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * indianNationalIdChecks('234567890124'); // true
 * indianNationalIdChecks('234567890125'); // false
 * ```
 */
export function indianNationalIdChecks(value: string): boolean {
    return verhoeffChecksum(value) === 0;
}

/**
 * Checks China's current 18-character resident number or legacy 15-digit form.
 * Requires a format-checked address/date/serial structure. Address allocation is
 * not looked up; the legacy form implies 1900–1999 and has no check character.
 * @param value - Fifteen ASCII digits or seventeen digits followed by 0–9/X.
 * @returns Whether the encoded Gregorian date and applicable MOD 11-2 check pass.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * chineseNationalIdChecks('11010519491231002X'); // true
 * chineseNationalIdChecks('110105194912310021'); // false
 * ```
 */
export function chineseNationalIdChecks(value: string): boolean {
    const legacy = value.length === 15;
    const digits = legacy ? value.slice(0, 6) + '19' + value.slice(6) : value;
    if (
        !isValidDateParts(
            Number(digits.slice(6, 10)),
            Number(digits.slice(10, 12)),
            Number(digits.slice(12, 14))
        )
    )
        return false;
    return (
        legacy ||
        '10X98765432'.charAt(
            weightedModulus(
                value.slice(0, 17),
                [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2],
                11
            )
        ) === value.charAt(17)
    );
}

/**
 * Checks a format-checked Japanese My Number's trailing MOD 11 control digit.
 * The weights start at two at the payload's right and cycle after seven.
 * @param value - Twelve ASCII digits without separators.
 * @returns Whether the control digit matches, without a registry lookup.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * japaneseNationalIdChecks('123456789018'); // true
 * japaneseNationalIdChecks('123456789019'); // false
 * ```
 */
export function japaneseNationalIdChecks(value: string): boolean {
    const remainder = weightedModulus(value.slice(0, 11), [6, 5, 4, 3, 2, 7, 6, 5, 4, 3, 2], 11);
    return (remainder <= 1 ? 0 : 11 - remainder) === Number(value.charAt(11));
}

/**
 * Checks a format-checked Taiwan citizen ID's alphabet conversion and MOD 10 sum.
 * @param value - One uppercase ASCII letter, gender 1/2, and eight digits.
 * @returns Whether the official letter mapping and weighted checksum match.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * taiwaneseNationalIdChecks('A123456789'); // true
 * taiwaneseNationalIdChecks('A123456780'); // false
 * ```
 */
export function taiwaneseNationalIdChecks(value: string): boolean {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVXYWZIO';
    const prefix = String(alphabet.indexOf(value.charAt(0)) + 10);
    return weightedModulus(prefix + value.slice(1), [1, 9, 8, 7, 6, 5, 4, 3, 2, 1, 1], 10) === 0;
}

/**
 * Checks an Indonesian NIK's encoded possible date after a sixteen-digit format check.
 * Female day values have forty subtracted. Uses 2000 + YY for calendar validity;
 * no current-year century inference or administrative-code allocation lookup occurs.
 * @param value - Six area digits, DDMMYY and four serial digits.
 * @returns Whether the encoded date exists; NIK has no public check digit.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * indonesianNationalIdChecks('3173010101900001'); // true
 * indonesianNationalIdChecks('3173013102900001'); // false
 * ```
 */
export function indonesianNationalIdChecks(value: string): boolean {
    const encodedDay = Number(value.slice(6, 8));
    return isValidDateParts(
        2000 + Number(value.slice(10, 12)),
        Number(value.slice(8, 10)),
        encodedDay > 40 ? encodedDay - 40 : encodedDay
    );
}

/**
 * Checks a format-checked Malaysian twelve-digit NRIC's possible YYMMDD date.
 * @param value - Twelve ASCII digits without separators.
 * @returns Whether the possible date exists; state allocation and issuance are not checked.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * malaysianNationalIdChecks('900101011234'); // true
 * malaysianNationalIdChecks('900231011234'); // false
 * ```
 */
export function malaysianNationalIdChecks(value: string): boolean {
    return isValidDateParts(
        2000 + Number(value.slice(0, 2)),
        Number(value.slice(2, 4)),
        Number(value.slice(4, 6))
    );
}

/**
 * Checks Thailand's weighted MOD 11 control after the caller verifies the format.
 * @param value - Thirteen digits, bare or grouped as d-dddd-ddddd-dd-d.
 * @returns Whether the final control digit matches the weighted payload.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * thaiNationalIdChecks('1103700012346'); // true
 * thaiNationalIdChecks('1103700012347'); // false
 * ```
 */
export function thaiNationalIdChecks(value: string): boolean {
    const digits = value.replace(/-/g, '');
    return (
        (11 - weightedModulus(digits.slice(0, 12), [13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2], 11)) %
            10 ===
        Number(digits.charAt(12))
    );
}

/**
 * Checks a Singapore NRIC control or the documented FIN format.
 * Expects format-checked uppercase ASCII. FIN F/G/M receives format-only validation;
 * its checksum mapping is not inferred from the NRIC mapping.
 * @param value - Prefix S/T/F/G/M, seven digits and a control letter.
 * @returns Whether the NRIC weighted control matches or the FIN format is recognized.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * singaporeanNationalIdChecks('S1234567D'); // true
 * singaporeanNationalIdChecks('S1234567A'); // false
 * ```
 */
export function singaporeanNationalIdChecks(value: string): boolean {
    if (/^[FGM]/.test(value)) return true;
    const offset = value.charAt(0) === 'T' ? 4 : 0;
    return (
        'JZIHGFEDCBA'.charAt(
            (weightedModulus(value.slice(1, 8), [2, 7, 6, 5, 4, 3, 2], 11) + offset) % 11
        ) === value.charAt(8)
    );
}

/**
 * Checks an Israeli identity number using decimal Luhn and optional leading zeros.
 * @param value - One to nine format-checked ASCII digits, including the check digit.
 * @returns Whether a nonzero number passes Luhn; no allocation or identity check.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * israeliNationalIdChecks('123456782'); // true
 * israeliNationalIdChecks('123456783'); // false
 * ```
 */
export function israeliNationalIdChecks(value: string): boolean {
    return /[1-9]/.test(value) && luhnChecksum(value.padStart(9, '0')) === 0;
}

/**
 * Checks Emirates ID's Luhn control after the caller validates prefix and grouping.
 * @param value - Fifteen digits, bare or grouped 784-yyyy-ddddddd-d.
 * @returns Whether the decimal checksum passes; the year is not verified as birth year.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * emiratesNationalIdChecks('784200512345677'); // true
 * emiratesNationalIdChecks('784200512345678'); // false
 * ```
 */
export function emiratesNationalIdChecks(value: string): boolean {
    return luhnChecksum(value.replace(/-/g, '')) === 0;
}

/**
 * Checks Kazakhstan's twelve-digit IIN control using both statutory weight passes.
 * Birth date and gender are not inferred: official guidance states they need not
 * match the holder's details, and the IIN is retained after those details change.
 * @param value - Twelve format-checked ASCII digits.
 * @returns Whether a representable MOD 11 control matches.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * kazakhstaniNationalIdChecks('123456789013'); // true
 * kazakhstaniNationalIdChecks('123456789012'); // false
 * ```
 */
export function kazakhstaniNationalIdChecks(value: string): boolean {
    let remainder = weightedModulus(value.slice(0, 11), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], 11);
    if (remainder === 10)
        remainder = weightedModulus(value.slice(0, 11), [3, 4, 5, 6, 7, 8, 9, 10, 11, 1, 2], 11);
    return remainder === Number(value.charAt(11));
}

/**
 * Checks Uzbekistan's PINFL date, century marker and repeating 731 MOD 10 control.
 * Requires fourteen digits with a 1–6 gender/century prefix; no allocation lookup.
 * @param value - Format-checked personal identification number.
 * @returns Whether the encoded date and control digit pass.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * uzbekistaniNationalIdChecks('30101901234569'); // true
 * uzbekistaniNationalIdChecks('30101901234560'); // false
 * ```
 */
export function uzbekistaniNationalIdChecks(value: string): boolean {
    const century = 1700 + Math.ceil(Number(value.charAt(0)) / 2) * 100;
    return (
        isValidDateParts(
            century + Number(value.slice(5, 7)),
            Number(value.slice(3, 5)),
            Number(value.slice(1, 3))
        ) &&
        weightedModulus(value.slice(0, 13), [7, 3, 1, 7, 3, 1, 7, 3, 1, 7, 3, 1, 7], 10) ===
            Number(value.charAt(13))
    );
}

/**
 * Checks Hong Kong's printed optional processing check character using MOD 11.
 * The Immigration Department defines the bare prefix/six digits as the identity
 * number, with the parenthesized check character separate. Bare numbers therefore
 * receive format-only validation; provided controls must match the weighted sum.
 * @param value - Format-checked uppercase prefix, six digits and optional control.
 * @returns Whether an absent control or the numeric/A processing control is valid.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * hongKongNationalIdChecks('A123456(3)'); // true
 * hongKongNationalIdChecks('A123456(4)'); // false
 * ```
 */
export function hongKongNationalIdChecks(value: string): boolean {
    const prefixLength = /^[A-Z]{2}/.test(value) ? 2 : 1;
    const compact = value.replace(/[()]/g, '');
    if (compact.length === prefixLength + 6) return true;
    const digits = prefixLength === 1 ? ' ' + compact : compact;
    return (
        weightedModulus(digits, [9, 8, 7, 6, 5, 4, 3, 2, 1], 11, {
            alphabet: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ ',
        }) === 0
    );
}

/**
 * Checks Saudi citizen and resident identity numbers using the published Luhn sum.
 * The caller checks ten digits and citizen/resident prefix 1/2. Border, visa,
 * health and passport numbers are separate identifiers.
 * @param value - Ten format-checked ASCII identity-number digits.
 * @returns Whether the national/resident identity checksum passes.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * saudiNationalIdChecks('1000000008'); // true
 * saudiNationalIdChecks('1000000009'); // false
 * ```
 */
export function saudiNationalIdChecks(value: string): boolean {
    return luhnChecksum(value) === 0;
}

/**
 * Checks Sri Lankan NIC birth years and ordinal days after exact format validation.
 * Legacy YY uses a possible 2000–2099 year; current YYYY is explicit. Ordinal days
 * 501–866 encode female births by adding 500. Serial and checksum fields are not checked.
 * @param value - Nine digits and V/X in either case, or twelve ASCII digits.
 * @returns Whether the year and sex-adjusted ordinal day describe an existing day.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * sriLankanNationalIdChecks('855420159V'); // true
 * sriLankanNationalIdChecks('850000159V'); // false
 * ```
 */
export function sriLankanNationalIdChecks(value: string): boolean {
    const legacy = value.length === 10;
    const year = legacy ? 2000 + Number(value.slice(0, 2)) : Number(value.slice(0, 4));
    const encodedDay = Number(value.slice(legacy ? 2 : 4, legacy ? 5 : 7));
    const ordinalDay = encodedDay > 500 ? encodedDay - 500 : encodedDay;
    return (
        isValidDateParts(year, 1, 1) &&
        ordinalDay >= 1 &&
        ordinalDay <= (isValidDateParts(year, 2, 29) ? 366 : 365)
    );
}

/**
 * Checks ordinary Korean citizen RRNs' date and 1900/2000 century marker.
 * Since 2020 the tail can be randomized, including for a reissued older person's
 * number. The old checksum cannot therefore be required based on birth year.
 * @param value - Thirteen digits, optionally with the positional hyphen; marker 1–4.
 * @returns Whether the encoded Gregorian date exists; no legacy-tail checksum is imposed.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * koreanNationalIdChecks('900101-1234567'); // true
 * koreanNationalIdChecks('900231-1234567'); // false
 * ```
 */
export function koreanNationalIdChecks(value: string): boolean {
    const digits = value.replace('-', '');
    const century = Number(digits.charAt(6)) <= 2 ? 1900 : 2000;
    return isValidDateParts(
        century + Number(digits.slice(0, 2)),
        Number(digits.slice(2, 4)),
        Number(digits.slice(4, 6))
    );
}
