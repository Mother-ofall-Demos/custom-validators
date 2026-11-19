import type { VatCountry } from './vat-countries.type.ts';
import { VAT_COUNTRY_ALGORITHMS } from './vat-country-algorithms.type.ts';
import { VAT_SHARED_JURISDICTIONS } from './vat-shared-juristriction.type.ts';
import { decimalModulus } from '../utilities/decimal-modulus/decimal-modulus.utility.ts';
import { isValidDateParts } from '../utilities/is-valid-date-parts/is-valid-date-parts.utility.ts';
import { iso7064Mod11_10 } from '../utilities/iso-7064-mod-11-10/iso-7064-mod-11-10.utility.ts';
import { luhnChecksum } from '../utilities/luhn/luhn.utility.ts';
import { mod97 } from '../utilities/mod-97/mod-97.utility.ts';
import { substitutionMod26 } from '../utilities/substitution-mod-26/substitution-mod-26.utility.ts';
import {
    brazilianCnpjChecksum,
    bulgarianVatChecksum,
    czechVatChecksum,
    dutchVatChecksum,
    ecuadorianRucChecksum,
    frenchVatChecksum,
    irishVatChecksum,
    koreanBrnChecksum,
    lithuanianVatChecksum,
    newZealandIrdChecksum,
    russianInnChecksum,
    spanishVatChecksum,
    turkishVknChecksum,
} from '../utilities/vat-checksums/vat-checksums.utility.ts';
import {
    weightedModulus,
    type WeightedModulusOptions,
} from '../utilities/weighted-modulus/weighted-modulus.utility.ts';

/** A verified national identifier scheme; this alone does not authorize a VAT prefix. */
export type VatCountryRule = {
    readonly format: RegExp;
    readonly checksum: (input: string) => boolean;
};

/** Explicit distinction between implemented mathematics and an unavailable local check. */
export type VatValidationStrategy =
    | { readonly status: 'verified'; readonly rule: VatCountryRule }
    | { readonly status: 'unverified' };

const WEIGHTS = {
    british: [8, 7, 6, 5, 4, 3, 2, 10, 1],
    mexican: [13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2],
    taiwan: [1, 2, 1, 2, 1, 2, 4, 1],
    belarus: [29, 23, 19, 17, 13, 7, 5, 3],
    singaporeBusiness: [10, 4, 9, 3, 8, 2, 7, 1],
    singaporeCompany: [10, 8, 6, 4, 9, 7, 5, 3, 1],
    singaporeOther: [4, 3, 5, 3, 10, 2, 2, 5, 7],
    salvadoranLegacy: [14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2],
    salvadoranCurrent: [2, 7, 6, 5, 4, 3, 2, 7, 6, 5, 4, 3, 2],
    australian: [10, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19],
    azerbaijan: [4, 1, 8, 6, 2, 7, 5, 3],
    swiss: [5, 4, 3, 2, 7, 6, 5, 4, 1],
    chilean: [3, 2, 7, 6, 5, 4, 3, 2],
    chinese: [1, 3, 9, 27, 19, 26, 16, 17, 20, 29, 25, 13, 8, 24, 10, 30, 28],
    colombian: [71, 67, 59, 53, 47, 43, 41, 37, 29, 23, 19, 17, 13, 7, 3],
    guatemalan: [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2],
    japanese: [2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1],
    norwegian: [3, 2, 7, 6, 5, 4, 3, 2, 1],
    paraguayan: [9, 8, 7, 6, 5, 4, 3, 2],
    romanian: [7, 5, 3, 2, 1, 7, 5, 3, 2],
    senegalese: [1, 2, 1, 2, 1, 2, 1, 2, 1],
    uruguayan: [4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2],
    vietnamese: [31, 29, 23, 19, 17, 13, 7, 5, 3],
    cypriotSubstitution: [1, 0, 5, 7, 9, 13, 15, 17, 19, 21],
} as const;

const BASE36 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const USCC_ALPHABET = '0123456789ABCDEFGHJKLMNPQRTUWXY';
const COMPLEMENT_11 = '00987654321';
const STRICT_COMPLEMENT_11 = '0X987654321';
const UNKNOWN_STRATEGY = { status: 'unverified' } as const;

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
function weightedRule(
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
function checkDigitRule(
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
function britishVatChecksum(input: string): boolean {
    if (/^[0-9]/.test(input)) {
        if (Number(input.slice(0, 9)) === 0) {
            return false;
        }
        const residue = weightedModulus(input.slice(0, 9), WEIGHTS.british, 97);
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
function mexicanRfcChecksum(input: string): boolean {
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
    const residue = weightedModulus(payload, WEIGHTS.mexican, 11, {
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
function taiwanUbnChecksum(input: string): boolean {
    const residue = weightedModulus(input, WEIGHTS.taiwan, 5, { digitSum: true });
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
function belarusUnpChecksum(input: string): boolean {
    const second = input.charAt(1);
    const payload = /[A-Z]/.test(second)
        ? input.charAt(0) + String('ABCEHKMOPT'.indexOf(second)) + input.slice(2, -1)
        : input.slice(0, -1);
    return (
        weightedModulus(payload, WEIGHTS.belarus, 11, { alphabet: BASE36 }) ===
        Number(input.slice(-1))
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
function singaporeUenChecksum(input: string): boolean {
    if (input.length === 9) {
        return (
            'XMKECAWLJDB'.charAt(
                weightedModulus(input.slice(0, -1), WEIGHTS.singaporeBusiness, 11)
            ) === input.slice(-1)
        );
    }
    if (/^[0-9]/.test(input)) {
        return (
            'ZKCMDNERGWH'.charAt(
                weightedModulus(input.slice(0, -1), WEIGHTS.singaporeCompany, 11)
            ) === input.slice(-1)
        );
    }
    const residue = weightedModulus(input.slice(0, -1), WEIGHTS.singaporeOther, 11, {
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
function salvadoranNitChecksum(input: string): boolean {
    const legacy = input.slice(10, 13) <= '100';
    const weights = legacy ? WEIGHTS.salvadoranLegacy : WEIGHTS.salvadoranCurrent;
    const residue = weightedModulus(input.slice(0, -1), weights, 11);
    return (legacy ? residue % 10 : ((11 - residue) % 11) % 10) === Number(input.slice(-1));
}

/**
 * Static, reviewed national rules. See docs/VAT.md for scheme limitations,
 * official sources, reference vectors, and prefixes accepted by the public API.
 * A national rule does not imply the existence of a country-prefixed VAT scheme.
 */
export const VAT_COUNTRY_RULES: Readonly<Partial<Record<VatCountry, VatCountryRule>>> = {
    AR: checkDigitRule(
        /^(20|23|24|27|30|33|34|50|51|55)[0-9]{9}$/,
        [5, 4, 3, 2, 7, 6, 5, 4, 3, 2],
        11,
        '09987654321'
    ),
    AT: {
        format: /^U[0-9]{8}$/,
        checksum: (input) =>
            (luhnChecksum(input.slice(1, -1)) + Number(input.slice(-1))) % 10 === 6,
    },
    AU: {
        format: /^[1-9][0-9]{10}$/,
        checksum: (input) => weightedModulus(input, WEIGHTS.australian, 89) === 10,
    },
    AZ: {
        format: /^[0-9]{9}[12]$/,
        checksum: (input) =>
            weightedModulus(input.slice(0, 8), WEIGHTS.azerbaijan, 11) === Number(input.charAt(8)),
    },
    BE: {
        format: /^[01][0-9]{9}$/,
        checksum: (input) =>
            Number(input) > 0 && 97 - mod97(input.slice(0, 8)) === Number(input.slice(-2)),
    },
    BG: { format: /^[0-9]{9,10}$/, checksum: bulgarianVatChecksum },
    BR: { format: /^[A-Z0-9]{12}[0-9]{2}$/, checksum: brazilianCnpjChecksum },
    BY: { format: /^(?:[1-7][0-9]|[ABCEHKM][ABCEHKMOPT])[0-9]{7}$/, checksum: belarusUnpChecksum },
    CA: {
        format: /^[1-9][0-9]{8}RT[0-9]{4}$/,
        checksum: (input) => luhnChecksum(input.slice(0, 9)) === 0,
    },
    CH: {
        format: /^[0-9]{9}(?:MWST|TVA|IVA|TPV)$/,
        checksum: (input) => weightedModulus(input.slice(0, 9), WEIGHTS.swiss, 11) === 0,
    },
    CL: {
        format: /^[0-9]{7,8}[0-9K]$/,
        checksum: (input) =>
            '0K987654321'.charAt(
                weightedModulus(input.slice(0, -1).padStart(8, '0'), WEIGHTS.chilean, 11)
            ) === input.slice(-1),
    },
    CN: {
        format: /^[0-9]{8}[0-9A-HJ-NPQRTUWXY]{10}$/,
        checksum: (input) =>
            USCC_ALPHABET.charAt(
                (31 -
                    weightedModulus(input.slice(0, -1), WEIGHTS.chinese, 31, {
                        alphabet: USCC_ALPHABET,
                    })) %
                    31
            ) === input.slice(-1),
    },
    CO: {
        format: /^[0-9]{8,16}$/,
        checksum: (input) =>
            '01987654321'.charAt(
                weightedModulus(input.slice(0, -1).padStart(15, '0'), WEIGHTS.colombian, 11)
            ) === input.slice(-1),
    },
    CY: {
        format: /^(?!12)[0-9]{8}[A-Z]$/,
        checksum: (input) =>
            substitutionMod26(input.slice(0, 8), WEIGHTS.cypriotSubstitution) === input.slice(-1),
    },
    CZ: { format: /^[0-9]{8,10}$/, checksum: czechVatChecksum },
    DE: { format: /^[1-9][0-9]{8}$/, checksum: (input) => iso7064Mod11_10(input) === 1 },
    DK: weightedRule(/^[1-9][0-9]{7}$/, [2, 7, 6, 5, 4, 3, 2, 1], 11),
    DO: checkDigitRule(/^[0-9]{9}$/, [7, 9, 8, 6, 5, 4, 3, 2], 11, '21987654321'),
    EC: { format: /^[0-9]{13}$/, checksum: ecuadorianRucChecksum },
    EE: weightedRule(/^[0-9]{9}$/, [3, 7, 1, 3, 7, 1, 3, 7, 1], 10),
    ES: {
        format: /^(?:[0-9XYZKLM][0-9]{7}[A-Z]|[ABCDEFGHJNPQRSUVW][0-9]{7}[0-9A-J])$/,
        checksum: spanishVatChecksum,
    },
    FI: weightedRule(/^[0-9]{8}$/, [7, 9, 10, 5, 8, 4, 2, 1], 11),
    FR: { format: /^[0-9A-HJ-NP-Z]{2}[0-9]{9}$/, checksum: frenchVatChecksum },
    GB: {
        format: /^(?:[0-9]{9}(?:[0-9]{3})?|(?:GD|HA)(?:[0-9]{3}|8888[0-9]{5}))$/,
        checksum: britishVatChecksum,
    },
    GN: { format: /^[0-9]{9}$/, checksum: (input) => luhnChecksum(input) === 0 },
    GH: checkDigitRule(
        /^[PCGQV]00[0-9]{7}[0-9X]$/,
        [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
        11,
        '0123456789X',
        { alphabet: BASE36 }
    ),
    GR: checkDigitRule(/^[0-9]{9}$/, [256, 128, 64, 32, 16, 8, 4, 2], 11, '01234567890'),
    GT: {
        format: /^[0-9]{1,11}[0-9K]$/,
        checksum: (input) =>
            '0K987654321'.charAt(
                weightedModulus(input.slice(0, -1).padStart(11, '0'), WEIGHTS.guatemalan, 11)
            ) === input.slice(-1),
    },
    HR: { format: /^[0-9]{11}$/, checksum: (input) => iso7064Mod11_10(input) === 1 },
    HU: weightedRule(/^[0-9]{8}$/, [9, 7, 3, 1, 9, 7, 3, 1], 10),
    IE: { format: /^(?:[0-9]{7}[A-W]{1,2}|[0-9][A-Z][0-9]{5}[A-W])$/, checksum: irishVatChecksum },
    ID: {
        format: /^(?:[0-9]{15}|0[0-9]{15})$/,
        checksum: (input) => luhnChecksum(input.slice(0, input.length - 6)) === 0,
    },
    IL: { format: /^(?!000000000)[0-9]{9}$/, checksum: (input) => luhnChecksum(input) === 0 },
    IN: {
        format: /^(?:0[1-9]|[12][0-9]|3[0-8]|97|99)[A-Z]{3}[ABCFGHLJPT][A-Z][0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/,
        checksum: (input) => luhnChecksum(input, BASE36) === 0,
    },
    IT: {
        format: /^(?!0000000)[0-9]{7}(?:00[1-9]|0[1-9][0-9]|100|12[01]|888|999)[0-9]$/,
        checksum: (input) => luhnChecksum(input) === 0,
    },
    // Corporate-number mathematics only; noncorporate T+13 invoice IDs are unverified.
    JP: {
        format: /^[1-9][0-9]{12}$/,
        checksum: (input) =>
            9 - weightedModulus(input.slice(1), WEIGHTS.japanese, 9) === Number(input.charAt(0)),
    },
    KR: {
        format: /^(?![0-9]{3}00)(?![0-9]{5}0000)[1-9][0-9]{9}$/,
        checksum: (input) => Number(input.slice(0, 3)) >= 101 && koreanBrnChecksum(input),
    },
    LT: { format: /^(?:[0-9]{7}1[0-9]|[0-9]{10}1[0-9])$/, checksum: lithuanianVatChecksum },
    LU: {
        format: /^[0-9]{8}$/,
        checksum: (input) => decimalModulus(input.slice(0, 6), 89) === Number(input.slice(-2)),
    },
    // Personal PVN checks are not independently verified; new codes are random.
    LV: weightedRule(/^[4-9][0-9]{10}$/, [9, 1, 4, 8, 3, 10, 2, 5, 7, 6, 1], 11, 3),
    MA: { format: /^[0-9]{15}$/, checksum: (input) => mod97(input) === 0 },
    MD: checkDigitRule(/^[0-9]{13}$/, [7, 3, 1, 7, 3, 1, 7, 3, 1, 7, 3, 1], 10, '0123456789'),
    ME: checkDigitRule(/^[0-9]{8}$/, [8, 7, 6, 5, 4, 3, 2], 11, COMPLEMENT_11),
    MK: checkDigitRule(/^[0-9]{13}$/, [7, 6, 5, 4, 3, 2, 7, 6, 5, 4, 3, 2], 11, COMPLEMENT_11),
    MT: weightedRule(/^[1-9][0-9]{7}$/, [3, 4, 6, 7, 8, 9, 10, 1], 37),
    MX: { format: /^[A-Z&]{3,4}[0-9]{6}[1-9A-V][1-9A-Z][0-9A]$/, checksum: mexicanRfcChecksum },
    MZ: checkDigitRule(/^[0-9]{9}$/, [8, 9, 4, 5, 6, 7, 8, 9], 11, '01234567891'),
    NL: { format: /^[0-9]{9}B[0-9]{2}$/, checksum: dutchVatChecksum },
    NO: {
        format: /^[0-9]{9}MVA$/,
        checksum: (input) => weightedModulus(input.slice(0, 9), WEIGHTS.norwegian, 11) === 0,
    },
    NZ: { format: /^[0-9]{8,9}$/, checksum: newZealandIrdChecksum },
    PE: checkDigitRule(
        /^(?:10|15|17|20)[0-9]{9}$/,
        [5, 4, 3, 2, 7, 6, 5, 4, 3, 2],
        11,
        '10987654321'
    ),
    PL: weightedRule(/^[0-9]{10}$/, [6, 5, 7, 2, 3, 4, 5, 6, 7, -1], 11),
    PT: checkDigitRule(/^[1-9][0-9]{8}$/, WEIGHTS.paraguayan, 11, COMPLEMENT_11),
    PY: {
        format: /^[0-9]{2,9}$/,
        checksum: (input) =>
            COMPLEMENT_11.charAt(
                weightedModulus(input.slice(0, -1).padStart(8, '0'), WEIGHTS.paraguayan, 11)
            ) === input.slice(-1),
    },
    RO: {
        format: /^[1-9][0-9]{1,9}$/,
        checksum: (input) =>
            ((weightedModulus(input.slice(0, -1).padStart(9, '0'), WEIGHTS.romanian, 11) * 10) %
                11) %
                10 ===
            Number(input.slice(-1)),
    },
    RS: { format: /^[0-9]{9}$/, checksum: (input) => iso7064Mod11_10(input) === 1 },
    RU: { format: /^(?:[0-9]{10}|[0-9]{12})$/, checksum: russianInnChecksum },
    SE: { format: /^[0-9]{10}01$/, checksum: (input) => luhnChecksum(input.slice(0, 10)) === 0 },
    SG: {
        format: /^(?:[0-9]{8,9}[A-Z]|[RST][0-9]{2}(?:CC|CD|CH|CL|CM|CP|CS|CX|DP|FB|FC|FM|FN|GA|GB|GS|HS|LL|LP|MB|MC|MD|MH|MM|MQ|NB|NR|PA|PB|PF|RF|RP|SM|SS|TC|TU|VH|XL)[0-9]{4}[A-Z])$/,
        checksum: singaporeUenChecksum,
    },
    SI: checkDigitRule(/^[1-9][0-9]{7}$/, [8, 7, 6, 5, 4, 3, 2], 11, 'X0987654321'),
    SK: {
        format: /^[1-9][0-9][234789][0-9]{7}$/,
        checksum: (input) => decimalModulus(input, 11) === 0,
    },
    SN: {
        format: /^(?:[0-9]{7}|[0-9]{9})(?:[012][ABCDEFGHJKLMNPQRSTUVWZ][0-9])?$/,
        checksum: (input) =>
            weightedModulus(
                input
                    .slice(0, input.length === 10 || input.length === 12 ? -3 : undefined)
                    .padStart(9, '0'),
                WEIGHTS.senegalese,
                10
            ) === 0,
    },
    SV: { format: /^[019][0-9]{13}$/, checksum: salvadoranNitChecksum },
    TH: checkDigitRule(/^[0-8][0-9]{12}$/, WEIGHTS.mexican, 11, '10987654321'),
    TR: { format: /^[0-9]{10}$/, checksum: turkishVknChecksum },
    TW: { format: /^[0-9]{8}$/, checksum: taiwanUbnChecksum },
    UY: {
        format: /^(?:0[1-9]|1[0-9]|2[0-2])(?!000000)[0-9]{6}001[0-9]$/,
        checksum: (input) =>
            STRICT_COMPLEMENT_11.charAt(
                weightedModulus(input.slice(0, -1), WEIGHTS.uruguayan, 11)
            ) === input.slice(-1),
    },
    UA: checkDigitRule(/^[0-9]{10}$/, [-1, 5, 7, 9, 4, 6, 10, 5, 7], 11, '01234567890'),
    VE: {
        format: /^[VEJPG][0-9]{9}$/,
        checksum: (input) =>
            COMPLEMENT_11.charAt(
                (('VEJPG'.indexOf(input.charAt(0)) + 1) * 4 +
                    weightedModulus(input.slice(1, -1), WEIGHTS.chilean, 11)) %
                    11
            ) === input.slice(-1),
    },
    VN: {
        format: /^(?![0-9]{2}0000000)[0-9]{10}(?:[0-9]{3})?$/,
        checksum: (input) =>
            (input.length === 10 || !input.endsWith('000')) &&
            10 - weightedModulus(input.slice(0, 9), WEIGHTS.vietnamese, 11) ===
                Number(input.charAt(9)),
    },
    ZA: { format: /^[01239][0-9]{9}$/, checksum: (input) => luhnChecksum(input) === 0 },
};

/**
 * Resolves a country's implemented scheme, including the two shared jurisdictions.
 * Does not authorize IM/MC prefixes, guess a country, or claim registration status.
 * @param country - A country code from VAT_COUNTRIES.
 * @returns A verified national rule or an explicitly unverified strategy.
 * @example
 * ```ts
 * getVatValidationStrategy('IM').status; // 'verified' (GB rules)
 * getVatValidationStrategy('AD').status; // 'unverified'
 * ```
 */
export function getVatValidationStrategy(country: VatCountry): VatValidationStrategy {
    const jurisdiction =
        country === 'IM' || country === 'MC' ? VAT_SHARED_JURISDICTIONS[country] : country;
    const rule =
        VAT_COUNTRY_ALGORITHMS[jurisdiction] === 'UNVERIFIED'
            ? undefined
            : VAT_COUNTRY_RULES[jurisdiction];
    return rule === undefined ? UNKNOWN_STRATEGY : { status: 'verified', rule };
}

/**
 * Applies a selected national scheme internally, without guessing a jurisdiction.
 * This helper is not a public country-argument API. It accepts only uppercase
 * ASCII letters, digits and RFC's ampersand, without normalization.
 * @param country - An explicit inventory country, including shared jurisdictions.
 * @param identifier - National portion, without a recognized jurisdiction prefix.
 * @returns Whether a verified strategy passes its full format and checksum checks.
 * @example
 * ```ts
 * validateVatCountryIdentifier('BR', '12ABC34501DE35'); // true
 * validateVatCountryIdentifier('AD', '12345678'); // false
 * ```
 */
export function validateVatCountryIdentifier(country: VatCountry, identifier: string): boolean {
    if (/[^A-Z0-9&]/.test(identifier)) {
        return false;
    }
    const strategy = getVatValidationStrategy(country);
    return (
        strategy.status === 'verified' &&
        strategy.rule.format.test(identifier) &&
        strategy.rule.checksum(identifier)
    );
}
