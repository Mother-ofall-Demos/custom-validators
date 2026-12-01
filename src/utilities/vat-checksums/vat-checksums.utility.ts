import type { VatCountryRule } from '../../types/vat-country-rules.type.ts';
import type { WeightedModulusOptions } from '../../types/weighted-modulus-options.type.ts';
import { VAT_WEIGHTS, VAT_CHECKSUM_CHARACTERS } from '../../enums/vat-checksum-parameters.enum.ts';
import { isValidDateParts } from '../is-valid-date-parts/is-valid-date-parts.utility.ts';
import { decimalModulus } from '../decimal-modulus/decimal-modulus.utility.ts';
import { convertLettersToNumbers } from '../convert-letters-to-numbers/convert-letters-to-numbers.utility.ts';
import { luhnCheckDigit, luhnChecksum } from '../luhn/luhn.utility.ts';
import { mod97 } from '../mod-97/mod-97.utility.ts';
import { weightedModulus } from '../weighted-modulus/weighted-modulus.utility.ts';

export { isValidDateParts } from '../is-valid-date-parts/is-valid-date-parts.utility.ts';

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

/**
 * Creates a static rule for a weighted sum with an expected residue.
 * All format expressions must be anchored; the dispatcher additionally rejects
 * non-ASCII characters and final newlines before using an expression.
 * @param format - Complete national structure, without its jurisdiction prefix.
 * @param weights - One weight per character participating in the sum.
 * @param modulus - Divisor from 2 to 97.
 * @param expected - Required residue, zero by default.
 * @returns A rule with a pure checksum callback; parameters are not mutated.
 * @example
 * ```ts
 * weightedRule(/^[0-9]{3}$/, [1, 1, 1], 10).checksum('127'); // true
 * weightedRule(/^[0-9]{3}$/, [1, 1, 1], 10).checksum('128'); // false
 * ```
 */
export function weightedRule(
    format: RegExp,
    weights: readonly number[],
    modulus: number,
    expected: number = 0
): VatCountryRule {
    return { format, checksum: (input) => weightedModulus(input, weights, modulus) === expected };
}

/**
 * Creates a rule comparing a trailing check character with a residue mapping.
 * Country-specific remainder exceptions are expressed in the mapping. A sentinel
 * outside the format alphabet makes an unrepresentable remainder fail validation.
 * @param format - Complete anchored national identifier expression.
 * @param weights - Payload weights, excluding the trailing check character.
 * @param modulus - Divisor from 2 to 97.
 * @param characters - Control character at each residue index.
 * @param options - Optional alphabet or digit-product reduction.
 * @returns A pure rule; caller must supply format-checked inputs to its callback.
 * @example
 * ```ts
 * checkDigitRule(/^[0-9]{3}$/, [1, 1], 10, '0987654321').checksum('127'); // true
 * checkDigitRule(/^[0-9]{3}$/, [1, 1], 10, '0987654321').checksum('128'); // false
 * ```
 */
export function checkDigitRule(
    format: RegExp,
    weights: readonly number[],
    modulus: number,
    characters: string,
    options: WeightedModulusOptions = {}
): VatCountryRule {
    return {
        format,
        checksum: (input) =>
            characters.charAt(weightedModulus(input.slice(0, -1), weights, modulus, options)) ===
            input.slice(-1),
    };
}

/**
 * Checks British standard/branch VAT and extended GD/HA identifiers.
 * Short GD/HA codes have no checksum and are conservatively rejected. The
 * documented weighted series accept residue zero or 42 (the 9755 scheme).
 * @param input - Format-checked national identifier, without GB/XI.
 * @returns Whether a supported checksum and any scheme range restrictions pass.
 * @example
 * ```ts
 * britishVatChecksum('980780684'); // true
 * britishVatChecksum('GD100'); // false
 * ```
 */
export function britishVatChecksum(input: string): boolean {
    if (/^[0-9]/.test(input)) {
        if (Number(input.slice(0, 9)) === 0) {
            return false;
        }
        const residue = weightedModulus(input.slice(0, 9), VAT_WEIGHTS.british, 97);
        return residue === 0 || (Number(input.slice(0, 3)) >= 100 && residue === 42);
    }
    if (input.length !== 11) {
        return false;
    }
    const department = Number(input.slice(6, 9));
    return (
        (input.startsWith('GD') ? department < 500 : department >= 500) &&
        department % 97 === Number(input.slice(9))
    );
}

/**
 * Checks Mexican RFC's final control digit and embedded Gregorian date.
 * Requires a complete 12/13-character ASCII RFC; Ñ cannot satisfy the public
 * ASCII contract. Name-derived homoclave characters cannot be recomputed here.
 * Known registrations with nonconforming checksums are conservatively rejected.
 * @param input - Format-checked complete company or individual RFC.
 * @returns Whether date and final MOD 11 control character pass.
 * @example
 * ```ts
 * mexicanRfcChecksum('GODE561231GR8'); // true
 * mexicanRfcChecksum('VACE460910SX6'); // false
 * ```
 */
export function mexicanRfcChecksum(input: string): boolean {
    const date = input.slice(input.length - 9, input.length - 3);
    if (
        !isValidDateParts(
            2000 + Number(date.slice(0, 2)),
            Number(date.slice(2, 4)),
            Number(date.slice(4))
        )
    ) {
        return false;
    }
    const payload = input.slice(0, -1).padStart(12, ' ');
    const residue = weightedModulus(payload, VAT_WEIGHTS.mexican, 11, {
        alphabet: '0123456789ABCDEFGHIJKLMN&OPQRSTUVWXYZ Ñ',
    });
    return '0A987654321'.charAt(residue) === input.slice(-1);
}

/**
 * Checks Taiwan UBN with the MOD 5 rule effective since April 2023.
 * Requires eight ASCII digits. A seventh digit of seven permits the carry variant.
 * @param input - Format-checked eight-digit UBN.
 * @returns Whether the ordinary or exceptional digit-sum condition passes.
 * @example
 * ```ts
 * taiwanUbnChecksum('04595257'); // true
 * taiwanUbnChecksum('10458575'); // true
 * ```
 */
export function taiwanUbnChecksum(input: string): boolean {
    const residue = weightedModulus(input, VAT_WEIGHTS.taiwan, 5, { digitSum: true });
    return residue === 0 || (input.charAt(6) === '7' && residue === 4);
}

/**
 * Checks Belarus numeric organisation or Latin-transliterated personal UNP.
 * Requires a format-checked nine-character UNP. Personal position two uses its
 * own ten-letter mapping; position one retains the base-36 numeric value.
 * @param input - Nine national characters without a prefix.
 * @returns Whether its weighted MOD 11 digit is representable and matches.
 * @example
 * ```ts
 * belarusUnpChecksum('MA1953684'); // true
 * belarusUnpChecksum('200988542'); // false
 * ```
 */
export function belarusUnpChecksum(input: string): boolean {
    const second = input.charAt(1);
    const payload = /[A-Z]/.test(second)
        ? input.charAt(0) + String('ABCEHKMOPT'.indexOf(second)) + input.slice(2, -1)
        : input.slice(0, -1);
    return (
        weightedModulus(payload, VAT_WEIGHTS.belarus, 11, {
            alphabet: VAT_CHECKSUM_CHARACTERS.base36,
        }) === Number(input.slice(-1))
    );
}

/**
 * Checks the three Singapore UEN families without consulting the current year.
 * Requires a format-checked ROB, ROC or other-entity UEN; dedicated M-prefixed
 * GST registrations are a different, unverified scheme. Issuance is not checked.
 * @param input - A nine- or ten-character national UEN.
 * @returns Whether the applicable weighted MOD 11 check letter matches.
 * @example
 * ```ts
 * singaporeUenChecksum('197401143C'); // true
 * singaporeUenChecksum('197401143D'); // false
 * ```
 */
export function singaporeUenChecksum(input: string): boolean {
    if (input.length === 9) {
        return (
            'XMKECAWLJDB'.charAt(
                weightedModulus(input.slice(0, -1), VAT_WEIGHTS.singaporeBusiness, 11)
            ) === input.slice(-1)
        );
    }
    if (/^[0-9]/.test(input)) {
        return (
            'ZKCMDNERGWH'.charAt(
                weightedModulus(input.slice(0, -1), VAT_WEIGHTS.singaporeCompany, 11)
            ) === input.slice(-1)
        );
    }
    const residue = weightedModulus(input.slice(0, -1), VAT_WEIGHTS.singaporeOther, 11, {
        alphabet: 'ABCDEFGHJKLMNPQRSTUVWX0123456789',
    });
    return 'ABCDEFGHJKLMNPQRSTUVWX0123456789'.charAt((residue + 6) % 11) === input.slice(-1);
}

/**
 * Checks Salvadoran legacy/new NIT checksum weights selected by the serial.
 * Requires fourteen ASCII digits with leading digit 0, 1 or 9. These are the
 * documented NIT variants, not the separate personal DUI introduced as NIT.
 * @param input - Format-checked fourteen-digit NIT.
 * @returns Whether its check digit matches the serial's algorithm.
 * @example
 * ```ts
 * salvadoranNitChecksum('06140507071048'); // true
 * salvadoranNitChecksum('06140507071040'); // false
 * ```
 */
export function salvadoranNitChecksum(input: string): boolean {
    const legacy = input.slice(10, 13) <= '100';
    const weights = legacy ? VAT_WEIGHTS.salvadoranLegacy : VAT_WEIGHTS.salvadoranCurrent;
    const residue = weightedModulus(input.slice(0, -1), weights, 11);
    return (legacy ? residue % 10 : ((11 - residue) % 11) % 10) === Number(input.slice(-1));
}
