import type { PassportCountry } from './passport-countries.type.ts';

/** A documented national format profile; matching never confirms issuance or active status. */
export type PassportNumberFormat = Readonly<{
    pattern: RegExp;
    scope: string;
    sourceKind: 'authority' | 'reference' | 'mixed';
    sources: readonly string[];
}>;

/**
 * National format profiles reviewed on 2026-11-15. Missing countries use the
 * validator's broad ASCII-alphanumeric fallback. Profiles describe the stated
 * document generations, not every historical or exceptional travel document.
 * Reference profiles come from the named technical publisher, not an issuing
 * authority. Treat the object, entries, and regular expressions as read-only.
 * See docs/PASSPORTS.md for the complete coverage matrix and source limitations.
 */
export const PASSPORT_NUMBER_FORMATS: Readonly<
    Partial<Record<PassportCountry, PassportNumberFormat>>
> = {
    AU: {
        pattern: /^[A-Z]{1,2}[0-9]{7}$/,
        scope: 'Australian passport document numbers: one or two letters and seven digits.',
        sourceKind: 'authority',
        sources: ['https://www.vic.gov.au/dgs-proof-identity-verification-user-guide'],
    },
    BR: {
        pattern: /^[A-Z]{2}[0-9]{6}$/,
        scope: 'Brazilian passport booklet numbers described by the Federal Police.',
        sourceKind: 'authority',
        sources: [
            'https://www.gov.br/pf/pt-br/assuntos/passaporte/ajuda/duvidas_/caderneta/caderneta-numero-onde-fica-e',
        ],
    },
    CA: {
        pattern: /^(?:[A-Z]{2}[0-9]{6}|[A-Z][0-9]{6}[A-Z]{2})$/,
        scope: 'IRCC format introduced in May 2023 plus the legacy shape documented by Microsoft.',
        sourceKind: 'mixed',
        sources: [
            'https://www.ircc.canada.ca/english/helpcentre/answer.asp?qnum=1446&top=8',
            'https://learn.microsoft.com/en-us/purview/sit-defn-canada-passport-number',
        ],
    },
    DE: {
        pattern: /^(?:[CFGHJKLMNPRTVWXYZ][0-9CFGHJKLMNPRTVWXYZ]{8}|[A-Z][0-9]{7})$/,
        scope: 'Electronic passport alphabet, retaining legacy zeroes, and temporary letter/seven-digit numbers; no issue-date or office-prefix check.',
        sourceKind: 'authority',
        sources: [
            'https://www.gesetze-im-internet.de/passv_2007/BJNR238610007.html',
            'https://www.gruenlandzentrum.org/wp-content/uploads/2023/12/Dokumentennummer.pdf',
        ],
    },
    ES: {
        pattern: /^[A-Z]{3}[0-9]{6}$/,
        scope: 'Ordinary and consular passport support numbers described in the DICIREG manual.',
        sourceKind: 'authority',
        sources: [
            'https://www.justizia.eus/contenidos/documentacion/jeus_doc_dicireg_manual/es_def/adjuntos/Manual_Usuario_DICIREG_SP33_P01_V1.pdf',
        ],
    },
    FR: {
        pattern: /^[0-9]{2}[A-Z]{2}[0-9]{5}$/,
        scope: 'Nine-character passport number described by France Titres-ANTS; batch-letter allocation is not checked.',
        sourceKind: 'authority',
        sources: ['https://www.plus.transformation.gouv.fr/experiences/4124633_passeport'],
    },
    GB: {
        pattern: /^[0-9]{9}$/,
        scope: 'Modern British passport books covered by HM Passport Office basic passport checks.',
        sourceKind: 'authority',
        sources: [
            'https://www.gov.uk/government/publications/basic-passport-checks/basic-passport-checks-accessible',
        ],
    },
    GR: {
        pattern: /^[A-Z]{2}[0-9]{7}$/,
        scope: 'Greek passport shape documented by Microsoft Purview; no issuer-series restrictions.',
        sourceKind: 'reference',
        sources: ['https://learn.microsoft.com/en-us/purview/sit-defn-greece-passport-number'],
    },
    IT: {
        pattern: /^[A-Z]{2}[0-9]{7}$/,
        scope: 'Ordinary electronic passport series described in the 23 March 2010 decree.',
        sourceKind: 'authority',
        sources: ['https://www.gazzettaufficiale.it/eli/gu/2010/05/19/115/sg/pdf'],
    },
    JP: {
        pattern: /^[A-Z]{2}[0-9]{7}$/,
        scope: 'Japanese passport shape documented by Microsoft Purview; no passport-type prefix check.',
        sourceKind: 'reference',
        sources: ['https://learn.microsoft.com/en-us/purview/sit-defn-japan-passport-number'],
    },
    KR: {
        pattern: /^M(?:[0-9]{8}|[0-9]{3}[A-Z][0-9]{4})$/,
        scope: 'Ordinary M-series electronic passports before and after the next-generation change; other document types are not profiled.',
        sourceKind: 'authority',
        sources: ['https://passport.go.kr/home/kor/contents.do?menuPos=60'],
    },
    LT: {
        pattern: /^[0-9]{8}$/,
        scope: 'Eight-digit passport numbers in the Lithuanian personalisation-centre guide.',
        sourceKind: 'authority',
        sources: [
            'https://adic.lrv.lt/uploads/adic/documents/files/LR%20asmens%20dokumentai_EN.pdf',
        ],
    },
    NL: {
        pattern: /^[A-NP-Z]{2}[A-NP-Z0-9]{6}[0-9]$/,
        scope: '2014 and 2021 passport-number layouts; O is excluded, legacy zeroes remain accepted without an issue-date check.',
        sourceKind: 'authority',
        sources: [
            'https://www.rvig.nl/kenmerken-paspoorten-identiteitskaart-2014-EN',
            'https://www.rvig.nl/kenmerken-paspoorten-2021-EN',
        ],
    },
    SG: {
        pattern: /^E[0-9]{7}[A-Z]$/,
        scope: 'Ordinary BioPass introduced in 2006; the final letter is format-checked only.',
        sourceKind: 'authority',
        sources: ['https://www.ica.gov.sg/news-and-publications/newsroom/media-release/827'],
    },
    TT: {
        pattern: /^(?:[0-9]{6}|[A-Z][0-9]{6,7}|[A-Z]{2}[0-9]{6})$/,
        scope: 'Machine-readable and older passport shapes listed in the embassy renewal checklist.',
        sourceKind: 'authority',
        sources: ['https://foreign.gov.tt/documents/1809/Checklist_for_MRP_Renewal.pdf'],
    },
    US: {
        pattern: /^(?:[0-9]{9}|[A-Z][0-9]{8})$/,
        scope: 'Numeric and letter/eight-digit book/card shapes described by AAMVA; allocated letter prefixes are not checked.',
        sourceKind: 'reference',
        sources: [
            'https://www.aamva.org/getmedia/e7c6c307-e4b6-492f-bbbe-681efbc9b066/D20-Traffic-Records-Systems-Data-Dictionary-%28JSON%29.pdf',
        ],
    },
};
