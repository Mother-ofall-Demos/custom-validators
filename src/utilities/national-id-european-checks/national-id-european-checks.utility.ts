import { shortYearFirstDateChecks } from '../national-id-date-checks/national-id-date-checks.utility.ts';
import { greekAfmChecksum } from '../greek-afm-checksum/greek-afm-checksum.utility.ts';
import { verhoeffChecksum } from '../verhoeff/verhoeff.utility.ts';
import { decimalModulus } from '../decimal-modulus/decimal-modulus.utility.ts';
import { mod97 } from '../mod-97/mod-97.utility.ts';
import { weightedModulus } from '../weighted-modulus/weighted-modulus.utility.ts';
import { isValidDateParts } from '../is-valid-date-parts/is-valid-date-parts.utility.ts';
import { luhnChecksum } from '../luhn/luhn.utility.ts';

/**
 * Checks a format-checked Finnish HETU date, individual number and MOD 31 control.
 * Supports +, -, A–F and Y/X/W/V/U century markers; no normalization or clock lookup.
 * @param value - Eleven uppercase ASCII HETU characters.
 * @returns Whether the encoded date, individual range 002–899, and checksum pass.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * finnishNationalIdChecks('131052-308T'); // true
 * finnishNationalIdChecks('131052-308A'); // false
 * ```
 */
export function finnishNationalIdChecks(value: string): boolean {
    const marker = value.charAt(6);
    const century = marker === '+' ? 1800 : '-YXWVU'.includes(marker) ? 1900 : 2000;
    const individual = Number(value.slice(7, 10));
    return (
        individual >= 2 &&
        individual <= 899 &&
        isValidDateParts(
            century + Number(value.slice(4, 6)),
            Number(value.slice(2, 4)),
            Number(value.slice(0, 2))
        ) &&
        '0123456789ABCDEFHJKLMNPRSTUVWXY'.charAt(
            Number(value.slice(0, 6) + value.slice(7, 10)) % 31
        ) === value.charAt(10)
    );
}

/**
 * Checks Swedish personal and coordination numbers with a format-checked date and Luhn.
 * Accepts ten or twelve digits with a positional hyphen, or plus in the short form.
 * Short years use a possible 2000–2099 date without inferring the holder's century;
 * coordination days have 60 subtracted. The sign's age condition requires registry data.
 * @param value - Format-checked personal or coordination number.
 * @returns Whether the possible calendar date and Luhn checksum pass.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * swedishNationalIdChecks('701063-2391'); // true
 * swedishNationalIdChecks('701063-2392'); // false
 * ```
 */
export function swedishNationalIdChecks(value: string): boolean {
    const digits = value.replace(/[-+]/g, '');
    const short = digits.slice(-10);
    const year =
        digits.length === 12 ? Number(digits.slice(0, 4)) : 2000 + Number(short.slice(0, 2));
    const encodedDay = Number(short.slice(4, 6));
    const day = encodedDay > 60 ? encodedDay - 60 : encodedDay;
    return isValidDateParts(year, Number(short.slice(2, 4)), day) && luhnChecksum(short) === 0;
}

/**
 * Checks Denmark's format-checked CPR birth date and documented century encoding.
 * CPR numbers issued since 2007 do not universally have a MOD 11 control digit.
 * @param value - Ten digits, optionally with a hyphen after the date.
 * @returns Whether the encoded date exists; this does not enforce MOD 11 or issuance.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * danishNationalIdChecks('010190-1234'); // true
 * danishNationalIdChecks('310290-1234'); // false
 * ```
 */
export function danishNationalIdChecks(value: string): boolean {
    const digits = value.replace('-', '');
    const year = Number(digits.slice(4, 6));
    const serial = Number(digits.charAt(6));
    const century =
        serial <= 3
            ? 1900
            : serial === 4 || serial === 9
              ? year <= 36
                  ? 2000
                  : 1900
              : year <= 57
                ? 2000
                : 1800;
    return isValidDateParts(century + year, Number(digits.slice(2, 4)), Number(digits.slice(0, 2)));
}

/**
 * Checks the shared Estonian/Lithuanian dated personal-code checksum profile.
 * Expects eleven digits with first digit 1–6, encoding 1800–2099 and gender.
 * @param value - Format-checked personal code including its control digit.
 * @returns Whether the date and primary/fallback MOD 11 check pass.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * balticNationalIdChecks('37605030299'); // true
 * balticNationalIdChecks('37605030290'); // false
 * ```
 */
export function balticNationalIdChecks(value: string): boolean {
    const year = 1700 + Math.ceil(Number(value.charAt(0)) / 2) * 100 + Number(value.slice(1, 3));
    if (!isValidDateParts(year, Number(value.slice(3, 5)), Number(value.slice(5, 7)))) return false;
    let remainder = weightedModulus(value.slice(0, 10), [1, 2, 3, 4, 5, 6, 7, 8, 9, 1], 11);
    if (remainder === 10)
        remainder = weightedModulus(value.slice(0, 10), [3, 4, 5, 6, 7, 8, 9, 1, 2, 3], 11) % 10;
    return remainder === Number(value.charAt(10));
}

/**
 * Checks Bulgaria's dated EGN profile after an exact ten-digit format check.
 * Month offsets 20 and 40 encode the nineteenth and twenty-first centuries.
 * @param value - Ten ASCII EGN digits including the control digit.
 * @returns Whether the date and weighted MOD 11 control match; does not test LNCh.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * bulgarianNationalIdChecks('7523169263'); // true
 * bulgarianNationalIdChecks('7523169264'); // false
 * ```
 */
export function bulgarianNationalIdChecks(value: string): boolean {
    const monthCode = Number(value.slice(2, 4));
    const century = monthCode > 40 ? 2000 : monthCode > 20 ? 1800 : 1900;
    const month = monthCode > 40 ? monthCode - 40 : monthCode > 20 ? monthCode - 20 : monthCode;
    return (
        isValidDateParts(century + Number(value.slice(0, 2)), month, Number(value.slice(4, 6))) &&
        weightedModulus(value.slice(0, 9), [2, 4, 8, 5, 10, 9, 7, 3, 6], 11) % 10 ===
            Number(value.charAt(9))
    );
}

/**
 * Checks a Dutch BSN's eleven-test, retaining a missing leading zero in short forms.
 * @param value - Eight or nine format-checked ASCII digits.
 * @returns Whether the nonzero number satisfies the official weighted MOD 11 sum.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * dutchNationalIdChecks('123456782'); // true
 * dutchNationalIdChecks('123456783'); // false
 * ```
 */
export function dutchNationalIdChecks(value: string): boolean {
    return (
        /[1-9]/.test(value) &&
        weightedModulus(value.padStart(9, '0'), [9, 8, 7, 6, 5, 4, 3, 2, -1], 11) === 0
    );
}

/**
 * Checks Romania's citizen CNP profile, including the new central county code 70.
 * Expects thirteen digits starting with 1–6; foreigner and special prefixes are separate.
 * @param value - Format-checked CNP with its final control digit.
 * @returns Whether birth date, nonzero serial, county, and MOD 11 control pass.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * romanianNationalIdChecks('1800101221144'); // true
 * romanianNationalIdChecks('1800101221145'); // false
 * ```
 */
export function romanianNationalIdChecks(value: string): boolean {
    const prefix = Number(value.charAt(0));
    const century = prefix <= 2 ? 1900 : prefix <= 4 ? 1800 : 2000;
    const county = Number(value.slice(7, 9));
    const remainder = weightedModulus(value.slice(0, 12), [2, 7, 9, 1, 4, 6, 3, 5, 8, 2, 7, 9], 11);
    return (
        isValidDateParts(
            century + Number(value.slice(1, 3)),
            Number(value.slice(3, 5)),
            Number(value.slice(5, 7))
        ) &&
        ((county >= 1 && county <= 46) || county === 51 || county === 52 || county === 70) &&
        value.slice(9, 12) !== '000' &&
        (remainder === 10 ? 1 : remainder) === Number(value.charAt(12))
    );
}

/**
 * Checks Norwegian national and D numbers using the pre-2032 century and MOD 11 rules.
 * Requires eleven digits. D-number days have forty subtracted; H numbers are separate.
 * @param value - Format-checked complete national or D number.
 * @returns Whether the encoded date, individual range and both check digits pass.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * norwegianNationalIdChecks('01010101006'); // true
 * norwegianNationalIdChecks('01010101007'); // false
 * ```
 */
export function norwegianNationalIdChecks(value: string): boolean {
    const year = Number(value.slice(4, 6));
    const individual = Number(value.slice(6, 9));
    const century =
        individual < 500 || (individual >= 900 && year >= 40)
            ? 1900
            : individual < 750 && year >= 54
              ? 1800
              : year <= 39
                ? 2000
                : undefined;
    const encodedDay = Number(value.slice(0, 2));
    if (
        century === undefined ||
        !isValidDateParts(
            century + year,
            Number(value.slice(2, 4)),
            encodedDay > 40 ? encodedDay - 40 : encodedDay
        )
    )
        return false;
    const first = (11 - weightedModulus(value.slice(0, 9), [3, 7, 6, 1, 8, 9, 4, 5, 2], 11)) % 11;
    const second =
        (11 - weightedModulus(value.slice(0, 10), [5, 4, 3, 2, 7, 6, 5, 4, 3, 2], 11)) % 11;
    return first === Number(value.charAt(9)) && second === Number(value.charAt(10));
}

/**
 * Checks Belgian National Register numbers with known full birth dates.
 * Both pre-2000 and 2000-prefixed MOD 97 calculations are supported. BIS and
 * unknown-date allocations are separate profiles and are not accepted here.
 * @param value - Eleven format-checked ASCII digits.
 * @returns Whether the control, serial range 001–998 and corresponding date pass.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * belgianNationalIdChecks('42012205181'); // true
 * belgianNationalIdChecks('42012205182'); // false
 * ```
 */
export function belgianNationalIdChecks(value: string): boolean {
    const serial = Number(value.slice(6, 9));
    if (serial === 0 || serial > 998) return false;
    const control = Number(value.slice(9));
    const payload = value.slice(0, 9);
    const century =
        97 - mod97(payload) === control
            ? 1900
            : 97 - mod97('2' + payload) === control
              ? 2000
              : undefined;
    return (
        century !== undefined &&
        isValidDateParts(
            century + Number(value.slice(0, 2)),
            Number(value.slice(2, 4)),
            Number(value.slice(4, 6))
        )
    );
}

/**
 * Checks Portugal's civil identity number and complete Citizen Card using the published
 * civil MOD 11 and document MOD 10 procedures. The latter differs from Luhn MOD 36:
 * doubled values over nine have nine subtracted exactly once, including letters.
 * @param value - Nine civil digits, or DDDDDDDDCAAT bare/with the two official separating spaces.
 * @returns Whether the civil control and any supplied full-document control match;
 * this does not confirm issuance.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * portugueseNationalIdChecks('00000000 0 ZZ4'); // true (official arithmetic example)
 * portugueseNationalIdChecks('00000000 0 ZZ5'); // false
 * ```
 */
export function portugueseNationalIdChecks(value: string): boolean {
    const digits = value.replace(/ /g, '');
    if (!portugueseCivilNumberChecks(digits.slice(0, 9))) return false;
    if (digits.length === 9) return true;
    const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let sum = 0;
    for (let index = 0; index < digits.length; index++) {
        const character = alphabet.indexOf(digits.charAt(index));
        const product = character * (index % 2 === 0 ? 2 : 1);
        sum += index % 2 === 0 && product > 9 ? product - 9 : product;
    }
    return sum % 10 === 0;
}

/**
 * Checks Czech and Slovak birth numbers' dates and MOD 11 control.
 * The nine-digit legacy form predates 1954 and cannot have a zero serial. The
 * ten-digit profile uses the documented 1954 century transition and permits the
 * pre-1986 remainder-ten/zero-control exception. No current-year inference occurs.
 * @param value - Nine/ten digits with an optional slash after the first six.
 * @param overflowMonth - Whether to permit Czech +20/+70 month codes from 2004.
 * @returns Whether a supported date, legacy shape and applicable control pass.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * birthNumberChecks('7103192745', true); // true
 * birthNumberChecks('7103192746', true); // false
 * ```
 */
export function birthNumberChecks(value: string, overflowMonth: boolean = false): boolean {
    const digits = value.replace('/', '');
    const yearCode = Number(digits.slice(0, 2));
    const legacy = digits.length === 9;
    const year = legacy
        ? (yearCode < 54 ? 1900 : 1800) + yearCode
        : (yearCode < 54 ? 2000 : 1900) + yearCode;
    const encodedMonth = Number(digits.slice(2, 4));
    let month = encodedMonth > 50 ? encodedMonth - 50 : encodedMonth;
    if (month > 20 && overflowMonth && year >= 2004) month -= 20;
    if (!isValidDateParts(year, month, Number(digits.slice(4, 6)))) return false;
    if (legacy) return digits.slice(6) !== '000';
    return (
        decimalModulus(digits, 11) === 0 ||
        (year < 1986 && digits.endsWith('0') && decimalModulus(digits.slice(0, 9), 11) === 10)
    );
}

/**
 * Checks the Czech birth-number profile including overflow-month allocations.
 * @param value - Format-checked nine/ten digits with an optional positional slash.
 * @returns Whether birthNumberChecks accepts the complete Czech profile.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * czechNationalIdChecks('710319/2745'); // true
 * czechNationalIdChecks('710319/2746'); // false
 * ```
 */
export function czechNationalIdChecks(value: string): boolean {
    return birthNumberChecks(value, true);
}

/**
 * Checks Iceland's personal kennitala date, century and MOD 11 control.
 * System identifiers and company numbers are separate profiles.
 * @param value - Ten digits, optionally with a hyphen after six digits; century 8/9/0.
 * @returns Whether the encoded Gregorian date and control match in the indicated century.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * icelandicNationalIdChecks('010190-1269'); // true
 * icelandicNationalIdChecks('310290-1239'); // false
 * ```
 */
export function icelandicNationalIdChecks(value: string): boolean {
    const digits = value.replace('-', '');
    const marker = Number(digits.charAt(9));
    const century = marker === 0 ? 2000 : 1000 + marker * 100;
    return (
        isValidDateParts(
            century + Number(digits.slice(4, 6)),
            Number(digits.slice(2, 4)),
            Number(digits.slice(0, 2))
        ) &&
        (11 - weightedModulus(digits.slice(0, 8), [3, 2, 7, 6, 5, 4, 3, 2], 11)) % 11 ===
            Number(digits.charAt(8))
    );
}

/**
 * Checks Latvia's dated legacy and randomized modern personal-code profiles.
 * Modern codes start with 32–39 and contain no date. Legacy codes use century
 * 0/1/2 for 1800/1900/2000. Control-generation rules are not inferred.
 * @param value - Eleven digits with optional hyphen after the first six.
 * @returns Whether the modern prefix or the legacy encoded date is valid.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * latvianNationalIdChecks('321234-56789'); // true
 * latvianNationalIdChecks('310290-10000'); // false
 * ```
 */
export function latvianNationalIdChecks(value: string): boolean {
    const digits = value.replace('-', '');
    if (/^3[2-9]/.test(digits)) return true;
    return isValidDateParts(
        1800 + Number(digits.charAt(6)) * 100 + Number(digits.slice(4, 6)),
        Number(digits.slice(2, 4)),
        Number(digits.slice(0, 2))
    );
}

/**
 * Checks Luxembourg's dated personal matricule with independent control digits.
 * Both controls cover the first eleven digits: the twelfth is Luhn and the
 * thirteenth is Verhoeff. The thirteenth is not computed over the twelfth.
 * @param value - Thirteen format-checked ASCII digits in YYYYMMDDXXXCC format.
 * @returns Whether the birth date and both published control algorithms pass.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * luxembourgNationalIdChecks('2000010100046'); // true
 * luxembourgNationalIdChecks('2000010100047'); // false
 * ```
 */
export function luxembourgNationalIdChecks(value: string): boolean {
    return (
        isValidDateParts(
            Number(value.slice(0, 4)),
            Number(value.slice(4, 6)),
            Number(value.slice(6, 8))
        ) &&
        luhnChecksum(value.slice(0, 12)) === 0 &&
        verhoeffChecksum(value.slice(0, 11) + value.charAt(12)) === 0
    );
}

/**
 * Checks Hungary's personal identifier with both statutory birth-era profiles.
 * Pre-1997 births use ascending weights; later births use descending weights.
 * Prefixes 3/4 can denote an old 1800s birth or a modern 2000s birth, so either
 * corresponding date/check combination can pass without external birth data.
 * @param value - Eleven format-checked ASCII digits starting with 1–8.
 * @returns Whether a statutory prefix, date and representable MOD 11 control pass.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * hungarianNationalIdChecks('19001010018'); // true
 * hungarianNationalIdChecks('19001010019'); // false
 * ```
 */
export function hungarianNationalIdChecks(value: string): boolean {
    const prefix = Number(value.charAt(0));
    const yearCode = Number(value.slice(1, 3));
    const legacyYear = (prefix <= 2 || prefix === 5 || prefix === 6 ? 1900 : 1800) + yearCode;
    const modernYear = (prefix <= 2 ? 1900 : 2000) + yearCode;
    const month = Number(value.slice(3, 5));
    const day = Number(value.slice(5, 7));
    const payload = value.slice(0, 10);
    const control = Number(value.charAt(10));
    return (
        (legacyYear < 1997 &&
            isValidDateParts(legacyYear, month, day) &&
            weightedModulus(payload, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 11) === control) ||
        (prefix <= 4 &&
            modernYear >= 1997 &&
            isValidDateParts(modernYear, month, day) &&
            weightedModulus(payload, [10, 9, 8, 7, 6, 5, 4, 3, 2, 1], 11) === control)
    );
}

/**
 * Checks Greece's format-checked police-card serial or twelve-character Personal Number.
 * Card serials have no check digit here. The Personal Number must contain a valid
 * nonzero AFM; its system-generated prefix control is not verified without a
 * published procedure. Standalone tax and social-security numbers are separate.
 * @param value - Format-checked identity-card serial or Personal Number.
 * @returns Whether the serial format or embedded AFM check passes.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * greekNationalIdChecks('ΑΒ1094259216'); // true (prefix control not verified)
 * greekNationalIdChecks('ΑΒ1094259217'); // false
 * ```
 */
export function greekNationalIdChecks(value: string): boolean {
    if (value.length !== 12) return true;
    const afm = value.slice(3);
    return afm !== '000000000' && greekAfmChecksum(afm);
}

/**
 * Checks a format-checked Dutch BSN or identity-card document number.
 * Lettered document numbers receive only format validation, while numeric BSNs
 * must satisfy the eleven-test. Document kind cannot be inferred from a serial.
 * @param value - Eight/nine numeric BSN digits or a lettered nine-character serial.
 * @returns Whether the documented document format or the BSN checksum passes.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * dutchIdentityChecks('ID1234567'); // true (format only)
 * dutchIdentityChecks('123456783'); // false
 * ```
 */
export function dutchIdentityChecks(value: string): boolean {
    return /^[A-Z]/.test(value) || dutchNationalIdChecks(value);
}

/**
 * Checks the published Swiss legacy identity-card document-field profile.
 * Bare eight-character serials receive format-only validation. Ten-character
 * processing fields include the ICAO 9303 control over nine characters; a single
 * filler has value zero. This is not a complete MRZ or an issuance check.
 * @param value - Format-checked letter/seven-digit serial or ten-character processing field.
 * @returns Whether an absent processing control or the supplied MOD 10 control passes.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * swissNationalIdChecks('X1234567<7'); // true
 * swissNationalIdChecks('X1234567<8'); // false
 * ```
 */
export function swissNationalIdChecks(value: string): boolean {
    if (value.length === 8) return true;
    const payload = value.slice(0, 9).replace('<', '0');
    return (
        weightedModulus(payload, [7, 3, 1, 7, 3, 1, 7, 3, 1], 10, {
            alphabet: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ',
        }) === Number(value.charAt(9))
    );
}

/**
 * Checks Caribbean Netherlands BSN or legacy dated sédula numbers.
 * The country profile checks the historical island-code ranges in eight-digit
 * numbers. Nine-digit BSNs instead require the Dutch eleven-test.
 * @param value - Eight dated personal digits or nine BSN digits, without separators.
 * @returns Whether the possible legacy date or the BSN checksum passes.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * caribbeanNetherlandsNationalIdChecks('90010160'); // true
 * caribbeanNetherlandsNationalIdChecks('90023160'); // false
 * ```
 */
export function caribbeanNetherlandsNationalIdChecks(value: string): boolean {
    return value.length === 8 ? shortYearFirstDateChecks(value) : dutchNationalIdChecks(value);
}

/**
 * Checks Portugal's nine-digit civil identity number with the MOD 11 procedure.
 * The caller supplies the complete zero-padded number including its check digit;
 * a remainder of zero or one maps to control zero. Does not verify registration.
 * @param value - Nine format-checked ASCII civil-number digits.
 * @returns Whether the control digit matches the weighted eight-digit payload.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * portugueseCivilNumberChecks('123456789'); // true
 * portugueseCivilNumberChecks('123456780'); // false
 * ```
 */
export function portugueseCivilNumberChecks(value: string): boolean {
    const remainder = weightedModulus(value.slice(0, 8), [9, 8, 7, 6, 5, 4, 3, 2], 11);
    return (remainder <= 1 ? 0 : 11 - remainder) === Number(value.charAt(8));
}
