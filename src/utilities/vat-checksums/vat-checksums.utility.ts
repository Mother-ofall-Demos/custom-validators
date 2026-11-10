import { decimalModulus } from '../decimal-modulus/decimal-modulus.utility.ts';
import { convertLettersToNumbers } from '../convert-letters-to-numbers/convert-letters-to-numbers.utility.ts';
import { luhnCheckDigit, luhnChecksum } from '../luhn/luhn.utility.ts';
import { mod97 } from '../mod-97/mod-97.utility.ts';
import { weightedModulus } from '../weighted-modulus/weighted-modulus.utility.ts';

const WEIGHTS = {
    ascendingOneToEight: [1, 2, 3, 4, 5, 6, 7, 8],
    bulgarianEntityFallback: [3, 4, 5, 6, 7, 8, 9, 10],
    bulgarianEgn: [2, 4, 8, 5, 10, 9, 7, 3, 6],
    bulgarianForeigner: [21, 19, 17, 13, 11, 9, 7, 3, 1],
    bulgarianOther: [4, 3, 2, 7, 6, 5, 4, 3, 2],
    descendingEightToTwo: [8, 7, 6, 5, 4, 3, 2],
    lithuanianTemporary: [1, 2, 3, 4, 5, 6, 7, 8, 9, 1, 2],
    lithuanianEntityFallback: [3, 4, 5, 6, 7, 8, 9, 1],
    lithuanianTemporaryFallback: [3, 4, 5, 6, 7, 8, 9, 1, 2, 3, 4],
    dutchLegacy: [9, 8, 7, 6, 5, 4, 3, 2, -1],
    cnpjFirst: [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2],
    cnpjSecond: [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2],
    ecuadorPublic: [3, 2, 7, 6, 5, 4, 3, 2, 1],
    ecuadorJuridical: [4, 3, 2, 7, 6, 5, 4, 3, 2, 1],
    newZealandPrimary: [3, 2, 7, 6, 5, 4, 3, 2],
    newZealandFallback: [7, 4, 3, 2, 5, 2, 7, 6],
    russianCompany: [2, 4, 10, 3, 5, 9, 4, 6, 8],
    russianPersonalFirst: [7, 2, 4, 10, 3, 5, 9, 4, 6, 8],
    russianPersonalSecond: [3, 7, 2, 4, 10, 3, 5, 9, 4, 6, 8],
    korean: [1, 3, 7, 1, 3, 7, 1, 3, 5],
} as const;

const FRENCH_ALPHABET = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const IRISH_ALPHABET = 'WABCDEFGHIJKLMNOPQRSTUV';
const CNPJ_ALPHABET = '0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/**
 * Checks Gregorian date parts without consulting the clock or normalizing dates.
 * @param year - Positive integer year.
 * @param month - Integer month from 1 to 12.
 * @param day - Integer day within that month.
 * @returns Whether all parts describe an actual calendar date.
 * @example
 * ```ts
 * isValidDateParts(2000, 2, 29); // true
 * isValidDateParts(1900, 2, 29); // false
 * ```
 */
export function isValidDateParts(year: number, month: number, day: number): boolean {
    const date = new Date(0);
    date.setUTCFullYear(year, month - 1, day);
    return (
        year > 0 &&
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
    );
}

/**
 * Checks Bulgarian 9-digit entity and 10-digit EGN, foreigner, and other variants.
 * Requires an already format-checked ASCII digit string; performs EGN date checks.
 * @param input - Exactly nine or ten digits, including the check digit.
 * @returns Whether a corresponding checksum and its necessary date checks pass.
 * @example
 * ```ts
 * bulgarianVatChecksum('175074752'); // true
 * bulgarianVatChecksum('175074751'); // false
 * ```
 */
export function bulgarianVatChecksum(input: string): boolean {
    const payload = input.slice(0, -1);
    const check = Number(input.slice(-1));
    if (input.length === 9) {
        let residue = weightedModulus(payload, WEIGHTS.ascendingOneToEight, 11);
        if (residue === 10) {
            residue = weightedModulus(payload, WEIGHTS.bulgarianEntityFallback, 11);
        }
        return residue % 10 === check;
    }
    const monthCode = Number(input.slice(2, 4));
    const century = monthCode > 40 ? 2000 : monthCode > 20 ? 1800 : 1900;
    const month = monthCode > 40 ? monthCode - 40 : monthCode > 20 ? monthCode - 20 : monthCode;
    const egn = weightedModulus(payload, WEIGHTS.bulgarianEgn, 11) % 10;
    return (
        (egn === check &&
            isValidDateParts(
                century + Number(input.slice(0, 2)),
                month,
                Number(input.slice(4, 6))
            )) ||
        weightedModulus(payload, WEIGHTS.bulgarianForeigner, 10) === check ||
        (11 - weightedModulus(payload, WEIGHTS.bulgarianOther, 11)) % 11 === check
    );
}

/**
 * Checks Czech entity, special individual and ten-digit birth-number variants.
 * Nine-digit historical birth numbers have no checksum and are rejected.
 * Requires an already format-checked 8–10 digit string; verifies embedded dates.
 * @param input - ASCII digits without CZ.
 * @returns Whether a supported variant passes its mathematical and date checks.
 * @example
 * ```ts
 * czechVatChecksum('25123891'); // true
 * czechVatChecksum('25123890'); // false
 * ```
 */
export function czechVatChecksum(input: string): boolean {
    if (input.length === 8) {
        const complement =
            (11 - weightedModulus(input.slice(0, -1), WEIGHTS.descendingEightToTwo, 11)) % 11;
        return input.charAt(0) !== '9' && (complement || 1) % 10 === Number(input.slice(-1));
    }
    if (input.length === 9) {
        const residue = weightedModulus(input.slice(1, -1), WEIGHTS.descendingEightToTwo, 11);
        return (
            input.startsWith('6') &&
            (8 - ((10 - residue) % 11) + 10) % 10 === Number(input.slice(-1))
        );
    }
    const shortYear = Number(input.slice(0, 2));
    const year = shortYear < 54 ? 2000 + shortYear : 1900 + shortYear;
    const month = (Number(input.slice(2, 4)) % 50) % 20;
    return (
        isValidDateParts(year, month, Number(input.slice(4, 6))) &&
        decimalModulus(input.slice(0, -1), 11) % 10 === Number(input.slice(-1))
    );
}

/**
 * Checks numeric and alphabetic French TVA keys and the underlying SIREN.
 * Monaco's 000-prefixed identifiers are exempt from SIREN Luhn validation.
 * Requires two format-checked key characters (excluding I/O) and nine digits.
 * @param input - Eleven characters without FR.
 * @returns Whether both applicable local checksum checks pass.
 * @example
 * ```ts
 * frenchVatChecksum('40303265045'); // true
 * frenchVatChecksum('41303265045'); // false
 * ```
 */
export function frenchVatChecksum(input: string): boolean {
    const siren = input.slice(2);
    if (!siren.startsWith('000') && luhnChecksum(siren) !== 0) {
        return false;
    }
    if (/^[0-9]{2}$/.test(input.slice(0, 2))) {
        return mod97(siren + '12') === Number(input.slice(0, 2));
    }
    const first = FRENCH_ALPHABET.indexOf(input.charAt(0));
    const second = FRENCH_ALPHABET.indexOf(input.charAt(1));
    const key = first < 10 ? first * 24 + second - 10 : first * 34 + second - 100;
    return (Number(siren) + 1 + Math.floor(key / 11)) % 11 === key % 11;
}

/**
 * Checks Irish current, legacy second-letter, and two-letter VAT variants.
 * Requires a format-checked identifier. Legacy +/* separators are not accepted
 * by the strict public contract, although their checksum transformation is identical.
 * @param input - Eight or nine ASCII alphanumeric characters without IE.
 * @returns Whether its weighted MOD 23 letter is correct.
 * @example
 * ```ts
 * irishVatChecksum('6433435OA'); // true
 * irishVatChecksum('6433435E'); // false
 * ```
 */
export function irishVatChecksum(input: string): boolean {
    const legacy = /[A-Z]/.test(input.charAt(1));
    const payload = legacy ? '0' + input.slice(2, 7) + input.charAt(0) : input.slice(0, 7);
    const additional = legacy ? 0 : IRISH_ALPHABET.indexOf(input.slice(8));
    const residue =
        (weightedModulus(payload, WEIGHTS.descendingEightToTwo, 23) + additional * 9) % 23;
    return IRISH_ALPHABET.charAt(residue) === input.charAt(7);
}

/**
 * Checks Lithuanian nine- and twelve-digit VAT checksums, including fallback weights.
 * Requires an already format-checked string with a penultimate digit of one.
 * @param input - Nine or twelve ASCII digits without LT.
 * @returns Whether the final check digit matches the applicable two-pass calculation.
 * @example
 * ```ts
 * lithuanianVatChecksum('119511515'); // true
 * lithuanianVatChecksum('100001919018'); // false
 * ```
 */
export function lithuanianVatChecksum(input: string): boolean {
    const payload = input.slice(0, -1);
    const weights = input.length === 9 ? WEIGHTS.ascendingOneToEight : WEIGHTS.lithuanianTemporary;
    let residue = weightedModulus(payload, weights, 11);
    if (residue === 10) {
        const secondary =
            input.length === 9
                ? WEIGHTS.lithuanianEntityFallback
                : WEIGHTS.lithuanianTemporaryFallback;
        residue = weightedModulus(payload, secondary, 11);
    }
    return residue % 10 === Number(input.slice(-1));
}

/**
 * Checks Dutch legacy eleven-test and post-2020 MOD 97 VAT identifiers.
 * Requires nine digits, B, and a nonzero two-digit establishment number.
 * The MOD 97 scheme expands the full NL-prefixed identifier with A=10 through Z=35.
 * @param input - Twelve format-checked characters without NL.
 * @returns Whether either of the two documented checksum schemes passes.
 * @example
 * ```ts
 * dutchVatChecksum('002455799B11'); // true
 * dutchVatChecksum('123456789B90'); // false
 * ```
 */
export function dutchVatChecksum(input: string): boolean {
    if (Number(input.slice(0, 9)) === 0 || input.endsWith('00')) {
        return false;
    }
    const legacy = weightedModulus(input.slice(0, 9), WEIGHTS.dutchLegacy, 11);
    return legacy === 0 || mod97(convertLettersToNumbers('NL' + input)) === 1;
}

/**
 * Checks Spanish DNI, NIE, K/L/M personal NIF, and entity NIF checksums.
 * Requires a format-checked nine-character ASCII identifier. Entity A/B/E/H
 * codes require a digit; P/Q/S require a letter; other entity types permit both.
 * @param input - Nine characters without ES.
 * @returns Whether the applicable numeric or letter control character matches.
 * @example
 * ```ts
 * spanishVatChecksum('B99286320'); // true
 * spanishVatChecksum('B99286321'); // false
 * ```
 */
export function spanishVatChecksum(input: string): boolean {
    const first = input.charAt(0);
    const last = input.slice(-1);
    if ('0123456789XYZKLM'.includes(first)) {
        const payload = 'XYZ'.includes(first)
            ? String('XYZ'.indexOf(first)) + input.slice(1, -1)
            : 'KLM'.includes(first)
              ? input.slice(1, -1)
              : input.slice(0, -1);
        return 'TRWAGMYFPDXBNJZSQVHLCKE'.charAt(decimalModulus(payload, 23)) === last;
    }
    const digit = luhnCheckDigit(input.slice(1, -1));
    const letter = 'JABCDEFGHI'.charAt(Number(digit));
    if ('ABEH'.includes(first)) {
        return last === digit;
    }
    if ('PQS'.includes(first)) {
        return last === letter;
    }
    return last === digit || last === letter;
}

/**
 * Checks both numeric and July-2026 alphanumeric Brazilian CNPJ check digits.
 * Requires twelve uppercase ASCII alphanumeric characters and two numeric checks.
 * Values are ASCII minus 48 (A=17), not base 36. No date-dependent behavior is used.
 * @param input - Fourteen format-checked characters, without a country prefix.
 * @returns Whether both sequential MOD 11 digits pass and the payload is nonzero.
 * @example
 * ```ts
 * brazilianCnpjChecksum('12ABC34501DE35'); // true
 * brazilianCnpjChecksum('16727230000198'); // false
 * ```
 */
export function brazilianCnpjChecksum(input: string): boolean {
    // The alphabet is contiguous ASCII 0..Z; format validation excludes punctuation.
    const alphabet = CNPJ_ALPHABET;
    const first = weightedModulus(input.slice(0, 12), WEIGHTS.cnpjFirst, 11, { alphabet });
    const second = weightedModulus(input.slice(0, 13), WEIGHTS.cnpjSecond, 11, { alphabet });
    return (
        input.slice(0, 12) !== '000000000000' &&
        ((11 - first) % 11) % 10 === Number(input.charAt(12)) &&
        ((11 - second) % 11) % 10 === Number(input.charAt(13))
    );
}

/**
 * Checks Ecuador RUC natural, public, and juridical checksum variants.
 * Requires thirteen ASCII digits; province, entity, and establishment are checked.
 * @param input - Thirteen digits without a prefix.
 * @returns Whether at least one applicable variant passes all local checks.
 * @example
 * ```ts
 * ecuadorianRucChecksum('1792060346001'); // true
 * ecuadorianRucChecksum('1763154690001'); // false
 * ```
 */
export function ecuadorianRucChecksum(input: string): boolean {
    const province = Number(input.slice(0, 2));
    if (!((province >= 1 && province <= 24) || province === 30 || province === 50)) {
        return false;
    }
    const type = Number(input.charAt(2));
    if (type === 6 || type === 9) {
        const publicValid =
            input.slice(-4) !== '0000' &&
            weightedModulus(input.slice(0, 9), WEIGHTS.ecuadorPublic, 11) === 0;
        if (publicValid) {
            return true;
        }
    }
    if (type <= 6) {
        return input.slice(-3) !== '000' && luhnChecksum(input.slice(0, 10)) === 0;
    }
    return (
        type === 9 &&
        input.slice(-3) !== '000' &&
        weightedModulus(input.slice(0, 10), WEIGHTS.ecuadorJuridical, 11) === 0
    );
}

/**
 * Checks New Zealand IRD numbers with primary and fallback MOD 11 weights.
 * Requires eight or nine ASCII digits. Uses the 2026 upper limit of 200,000,000;
 * the eight-digit form is internally left-padded only for checksum computation.
 * @param input - Eight or nine digits without NZ.
 * @returns Whether its range and a representable check digit pass.
 * @example
 * ```ts
 * newZealandIrdChecksum('49091850'); // true
 * newZealandIrdChecksum('136410133'); // false
 * ```
 */
export function newZealandIrdChecksum(input: string): boolean {
    const number = Number(input);
    if (number <= 10000000 || number >= 200000000) {
        return false;
    }
    const payload = input.slice(0, -1).padStart(8, '0');
    let residue = (11 - weightedModulus(payload, WEIGHTS.newZealandPrimary, 11)) % 11;
    if (residue === 10) {
        residue = (11 - weightedModulus(payload, WEIGHTS.newZealandFallback, 11)) % 11;
    }
    return residue === Number(input.slice(-1));
}

/**
 * Checks Russian company and personal INN check digits.
 * Requires exactly ten or twelve ASCII digits; no registration lookup occurs.
 * @param input - Format-checked INN without a prefix.
 * @returns Whether the single or both sequential control digits match.
 * @example
 * ```ts
 * russianInnChecksum('123456789047'); // true
 * russianInnChecksum('1234567895'); // false
 * ```
 */
export function russianInnChecksum(input: string): boolean {
    if (input.length === 10) {
        return (
            weightedModulus(input.slice(0, 9), WEIGHTS.russianCompany, 11) % 10 ===
            Number(input.slice(-1))
        );
    }
    return (
        weightedModulus(input.slice(0, 10), WEIGHTS.russianPersonalFirst, 11) % 10 ===
            Number(input.charAt(10)) &&
        weightedModulus(input.slice(0, 11), WEIGHTS.russianPersonalSecond, 11) % 10 ===
            Number(input.charAt(11))
    );
}

/**
 * Checks the transformed MOD 9 / MOD 10 Turkish business VKN checksum.
 * Requires ten ASCII digits; individual TCKN is a separate, unsupported scheme.
 * @param input - Format-checked ten-digit VKN.
 * @returns Whether the final check digit matches.
 * @example
 * ```ts
 * turkishVknChecksum('4540536920'); // true
 * turkishVknChecksum('4540536921'); // false
 * ```
 */
export function turkishVknChecksum(input: string): boolean {
    let sum = 0;
    for (let index = 0; index < 9; index++) {
        const offset = 9 - index;
        const value = (Number(input.charAt(index)) + offset) % 10;
        if (value !== 0) {
            sum += (value * 2 ** offset) % 9 || 9;
        }
    }
    return (10 - (sum % 10)) % 10 === Number(input.slice(-1));
}

/**
 * Checks South Korean BRN's weighted checksum and extra ninth-digit carry.
 * Requires ten ASCII digits; validates office/type/serial restrictions separately.
 * @param input - Format-checked ten-digit BRN.
 * @returns Whether its local check digit matches.
 * @example
 * ```ts
 * koreanBrnChecksum('1168200276'); // true
 * koreanBrnChecksum('1168200277'); // false
 * ```
 */
export function koreanBrnChecksum(input: string): boolean {
    const sum = weightedModulus(input.slice(0, 9), WEIGHTS.korean, 10);
    const carry = Math.floor((Number(input.charAt(8)) * 5) / 10);
    return (10 - ((sum + carry) % 10)) % 10 === Number(input.slice(-1));
}
