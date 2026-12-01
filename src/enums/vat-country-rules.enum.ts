import type { VatCountryRule } from '../types/vat-country-rules.type.ts';
import { VAT_WEIGHTS, VAT_CHECKSUM_CHARACTERS } from './vat-checksum-parameters.enum.ts';
import type { VatCountry } from '../types/vat-countries.type.ts';
import { decimalModulus } from '../utilities/decimal-modulus/decimal-modulus.utility.ts';
import { iso7064Mod11_10 } from '../utilities/iso-7064-mod-11-10/iso-7064-mod-11-10.utility.ts';
import { luhnChecksum } from '../utilities/luhn/luhn.utility.ts';
import { mod97 } from '../utilities/mod-97/mod-97.utility.ts';
import { substitutionMod26 } from '../utilities/substitution-mod-26/substitution-mod-26.utility.ts';
import {
    weightedRule,
    checkDigitRule,
    britishVatChecksum,
    mexicanRfcChecksum,
    taiwanUbnChecksum,
    belarusUnpChecksum,
    singaporeUenChecksum,
    salvadoranNitChecksum,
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
import { weightedModulus } from '../utilities/weighted-modulus/weighted-modulus.utility.ts';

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
        checksum: (input) => weightedModulus(input, VAT_WEIGHTS.australian, 89) === 10,
    },
    AZ: {
        format: /^[0-9]{9}[12]$/,
        checksum: (input) =>
            weightedModulus(input.slice(0, 8), VAT_WEIGHTS.azerbaijan, 11) ===
            Number(input.charAt(8)),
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
        checksum: (input) => weightedModulus(input.slice(0, 9), VAT_WEIGHTS.swiss, 11) === 0,
    },
    CL: {
        format: /^[0-9]{7,8}[0-9K]$/,
        checksum: (input) =>
            '0K987654321'.charAt(
                weightedModulus(input.slice(0, -1).padStart(8, '0'), VAT_WEIGHTS.chilean, 11)
            ) === input.slice(-1),
    },
    CN: {
        format: /^[0-9]{8}[0-9A-HJ-NPQRTUWXY]{10}$/,
        checksum: (input) =>
            VAT_CHECKSUM_CHARACTERS.usccAlphabet.charAt(
                (31 -
                    weightedModulus(input.slice(0, -1), VAT_WEIGHTS.chinese, 31, {
                        alphabet: VAT_CHECKSUM_CHARACTERS.usccAlphabet,
                    })) %
                    31
            ) === input.slice(-1),
    },
    CO: {
        format: /^[0-9]{8,16}$/,
        checksum: (input) =>
            '01987654321'.charAt(
                weightedModulus(input.slice(0, -1).padStart(15, '0'), VAT_WEIGHTS.colombian, 11)
            ) === input.slice(-1),
    },
    CY: {
        format: /^(?!12)[0-9]{8}[A-Z]$/,
        checksum: (input) =>
            substitutionMod26(input.slice(0, 8), VAT_WEIGHTS.cypriotSubstitution) ===
            input.slice(-1),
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
        { alphabet: VAT_CHECKSUM_CHARACTERS.base36 }
    ),
    GR: checkDigitRule(/^[0-9]{9}$/, [256, 128, 64, 32, 16, 8, 4, 2], 11, '01234567890'),
    GT: {
        format: /^[0-9]{1,11}[0-9K]$/,
        checksum: (input) =>
            '0K987654321'.charAt(
                weightedModulus(input.slice(0, -1).padStart(11, '0'), VAT_WEIGHTS.guatemalan, 11)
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
        checksum: (input) => luhnChecksum(input, VAT_CHECKSUM_CHARACTERS.base36) === 0,
    },
    IT: {
        format: /^(?!0000000)[0-9]{7}(?:00[1-9]|0[1-9][0-9]|100|12[01]|888|999)[0-9]$/,
        checksum: (input) => luhnChecksum(input) === 0,
    },
    // Corporate-number mathematics only; noncorporate T+13 invoice IDs are unverified.
    JP: {
        format: /^[1-9][0-9]{12}$/,
        checksum: (input) =>
            9 - weightedModulus(input.slice(1), VAT_WEIGHTS.japanese, 9) ===
            Number(input.charAt(0)),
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
    ME: checkDigitRule(
        /^[0-9]{8}$/,
        [8, 7, 6, 5, 4, 3, 2],
        11,
        VAT_CHECKSUM_CHARACTERS.complement11
    ),
    MK: checkDigitRule(
        /^[0-9]{13}$/,
        [7, 6, 5, 4, 3, 2, 7, 6, 5, 4, 3, 2],
        11,
        VAT_CHECKSUM_CHARACTERS.complement11
    ),
    MT: weightedRule(/^[1-9][0-9]{7}$/, [3, 4, 6, 7, 8, 9, 10, 1], 37),
    MX: { format: /^[A-Z&]{3,4}[0-9]{6}[1-9A-V][1-9A-Z][0-9A]$/, checksum: mexicanRfcChecksum },
    MZ: checkDigitRule(/^[0-9]{9}$/, [8, 9, 4, 5, 6, 7, 8, 9], 11, '01234567891'),
    NL: { format: /^[0-9]{9}B[0-9]{2}$/, checksum: dutchVatChecksum },
    NO: {
        format: /^[0-9]{9}MVA$/,
        checksum: (input) => weightedModulus(input.slice(0, 9), VAT_WEIGHTS.norwegian, 11) === 0,
    },
    NZ: { format: /^[0-9]{8,9}$/, checksum: newZealandIrdChecksum },
    PE: checkDigitRule(
        /^(?:10|15|17|20)[0-9]{9}$/,
        [5, 4, 3, 2, 7, 6, 5, 4, 3, 2],
        11,
        '10987654321'
    ),
    PL: weightedRule(/^[0-9]{10}$/, [6, 5, 7, 2, 3, 4, 5, 6, 7, -1], 11),
    PT: checkDigitRule(
        /^[1-9][0-9]{8}$/,
        VAT_WEIGHTS.paraguayan,
        11,
        VAT_CHECKSUM_CHARACTERS.complement11
    ),
    PY: {
        format: /^[0-9]{2,9}$/,
        checksum: (input) =>
            VAT_CHECKSUM_CHARACTERS.complement11.charAt(
                weightedModulus(input.slice(0, -1).padStart(8, '0'), VAT_WEIGHTS.paraguayan, 11)
            ) === input.slice(-1),
    },
    RO: {
        format: /^[1-9][0-9]{1,9}$/,
        checksum: (input) =>
            ((weightedModulus(input.slice(0, -1).padStart(9, '0'), VAT_WEIGHTS.romanian, 11) * 10) %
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
                VAT_WEIGHTS.senegalese,
                10
            ) === 0,
    },
    SV: { format: /^[019][0-9]{13}$/, checksum: salvadoranNitChecksum },
    TH: checkDigitRule(/^[0-8][0-9]{12}$/, VAT_WEIGHTS.mexican, 11, '10987654321'),
    TR: { format: /^[0-9]{10}$/, checksum: turkishVknChecksum },
    TW: { format: /^[0-9]{8}$/, checksum: taiwanUbnChecksum },
    UY: {
        format: /^(?:0[1-9]|1[0-9]|2[0-2])(?!000000)[0-9]{6}001[0-9]$/,
        checksum: (input) =>
            VAT_CHECKSUM_CHARACTERS.strictComplement11.charAt(
                weightedModulus(input.slice(0, -1), VAT_WEIGHTS.uruguayan, 11)
            ) === input.slice(-1),
    },
    UA: checkDigitRule(/^[0-9]{10}$/, [-1, 5, 7, 9, 4, 6, 10, 5, 7], 11, '01234567890'),
    VE: {
        format: /^[VEJPG][0-9]{9}$/,
        checksum: (input) =>
            VAT_CHECKSUM_CHARACTERS.complement11.charAt(
                (('VEJPG'.indexOf(input.charAt(0)) + 1) * 4 +
                    weightedModulus(input.slice(1, -1), VAT_WEIGHTS.chilean, 11)) %
                    11
            ) === input.slice(-1),
    },
    VN: {
        format: /^(?![0-9]{2}0000000)[0-9]{10}(?:[0-9]{3})?$/,
        checksum: (input) =>
            (input.length === 10 || !input.endsWith('000')) &&
            10 - weightedModulus(input.slice(0, 9), VAT_WEIGHTS.vietnamese, 11) ===
                Number(input.charAt(9)),
    },
    ZA: { format: /^[01239][0-9]{9}$/, checksum: (input) => luhnChecksum(input) === 0 },
};
