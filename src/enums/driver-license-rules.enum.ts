import type { DriverLicenseRule } from '../types/driver-license-rule.type.ts';
import {
    britishDriverLicenseChecks,
    ontarioDriverLicenseChecks,
} from '../utilities/driver-license-checks/driver-license-checks.utility.ts';
import { isSpanishNationalId } from '../utilities/national-id-checks/national-id-checks.utility.ts';

/**
 * Sourced national and regional licence-number profiles reviewed on 2026-11-21.
 * Entries cover only their documented scope; they never provide a generic fallback.
 * Treat the registry, entries and expressions as read-only. See docs/DRIVER-LICENSES.md.
 */
export const DRIVER_LICENSE_RULES = {
    AT: {
        name: 'Austria',
        pattern: /^(?:[0-9]{8})$/,
        scope: 'Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.',
        sources: [
            'https://learn.microsoft.com/en-us/purview/sit-defn-austria-drivers-license-number',
        ],
    },
    'AU-ACT': {
        name: 'Australian Capital Territory',
        pattern: /^(?:[0-9]{1,10})$/,
        scope: 'RapidID DVS licence-number input profile, distinct from the card number. Allocation and other issuer-generation restrictions are unverified; no spaces or arbitrary punctuation.',
        sources: [
            'https://developers.ridx.io/api/australian-document-validation/v1/validate-driver%27s-licence/',
        ],
    },
    'AU-NSW': {
        name: 'New South Wales',
        pattern: /^(?:[A-Z0-9]{6,8})$/,
        scope: 'RapidID DVS licence-number input profile, distinct from the card number. Allocation and other issuer-generation restrictions are unverified; no spaces or arbitrary punctuation.',
        sources: [
            'https://developers.ridx.io/api/australian-document-validation/v1/validate-driver%27s-licence/',
        ],
    },
    'AU-NT': {
        name: 'Northern Territory',
        pattern: /^(?:[0-9]{1,10})$/,
        scope: 'RapidID DVS licence-number input profile, distinct from the card number. Allocation and other issuer-generation restrictions are unverified; no spaces or arbitrary punctuation.',
        sources: [
            'https://developers.ridx.io/api/australian-document-validation/v1/validate-driver%27s-licence/',
        ],
    },
    'AU-QLD': {
        name: 'Queensland',
        pattern: /^(?:[0-9]{8,9})$/,
        scope: 'RapidID DVS licence-number input profile, distinct from the card number. Allocation and other issuer-generation restrictions are unverified; no spaces or arbitrary punctuation.',
        sources: [
            'https://developers.ridx.io/api/australian-document-validation/v1/validate-driver%27s-licence/',
        ],
    },
    'AU-SA': {
        name: 'South Australia',
        pattern: /^(?:[A-Z0-9]{6})$/,
        scope: 'RapidID DVS licence-number input profile, distinct from the card number. Allocation and other issuer-generation restrictions are unverified; no spaces or arbitrary punctuation.',
        sources: [
            'https://developers.ridx.io/api/australian-document-validation/v1/validate-driver%27s-licence/',
        ],
    },
    'AU-TAS': {
        name: 'Tasmania',
        pattern: /^(?:[A-Z0-9]{6,8})$/,
        scope: 'RapidID DVS licence-number input profile, distinct from the card number. Allocation and other issuer-generation restrictions are unverified; no spaces or arbitrary punctuation.',
        sources: [
            'https://developers.ridx.io/api/australian-document-validation/v1/validate-driver%27s-licence/',
        ],
    },
    'AU-VIC': {
        name: 'Victoria',
        pattern: /^(?:[0-9]{1,10})$/,
        scope: 'RapidID DVS licence-number input profile, distinct from the card number. Allocation and other issuer-generation restrictions are unverified; no spaces or arbitrary punctuation.',
        sources: [
            'https://developers.ridx.io/api/australian-document-validation/v1/validate-driver%27s-licence/',
        ],
    },
    'AU-WA': {
        name: 'Western Australia',
        pattern: /^(?:[0-9]{7})$/,
        scope: 'RapidID DVS licence-number input profile, distinct from the card number. Allocation and other issuer-generation restrictions are unverified; no spaces or arbitrary punctuation.',
        sources: [
            'https://developers.ridx.io/api/australian-document-validation/v1/validate-driver%27s-licence/',
            'https://www.transport.wa.gov.au/about-us/legal-information/privacy',
        ],
    },
    BE: {
        name: 'Belgium',
        pattern: /^(?:[0-9]{10})$/,
        scope: 'Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.',
        sources: [
            'https://learn.microsoft.com/en-us/purview/sit-defn-belgium-drivers-license-number',
        ],
    },
    BG: {
        name: 'Bulgaria',
        pattern: /^(?:[0-9]{9})$/,
        scope: 'Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.',
        sources: [
            'https://learn.microsoft.com/en-us/purview/sit-defn-bulgaria-drivers-license-number',
        ],
    },
    'CA-AB': {
        name: 'Alberta',
        pattern: /^(?:(?:[0-9]{5,9}|[0-9]{6}-[0-9]{3}))$/,
        scope: 'FMCSA layout plus the additional numeric lengths in the named Microsoft reference; AB also accepts its exact six-three printed hyphen grouping. Other versions and controls remain unverified.',
        sources: [
            'https://www.fmcsa.dot.gov/sites/fmcsa.dot.gov/files/2021-08/FMCSA_ForeignDriversLicense_Brochure-508c.pdf',
            'https://learn.microsoft.com/en-us/purview/sit-defn-canada-drivers-license-number',
        ],
    },
    'CA-BC': {
        name: 'British Columbia',
        pattern: /^(?:[0-9]{7,8})$/,
        scope: 'Seven digits on older cards or eight digits after the July 2023 change; excludes the separately appended client-number check digit.',
        sources: [
            'https://www.fmcsa.dot.gov/sites/fmcsa.dot.gov/files/2021-08/FMCSA_ForeignDriversLicense_Brochure-508c.pdf',
            'https://partners.icbc.com/assets/6cjn4yP78X3AOu0g5vLn1y/dln-faqs.pdf',
        ],
    },
    'CA-MB': {
        name: 'Manitoba',
        pattern: /^(?:[A-Z][A-Z*]{4}[A-Z][A-Z*][A-Z0-9]{2}[0-9][A-Z0-9]{2}[0-9])$/,
        scope: 'FMCSA commercial-licence recording layout, without separators; other document versions and encoded fields remain unverified. Asterisks are permitted only in the explicitly documented padding positions; punctuation is not otherwise removed.',
        sources: [
            'https://www.fmcsa.dot.gov/sites/fmcsa.dot.gov/files/2021-08/FMCSA_ForeignDriversLicense_Brochure-508c.pdf',
        ],
    },
    'CA-NB': {
        name: 'New Brunswick',
        pattern: /^(?:[0-9]{5,7})$/,
        scope: 'FMCSA layout plus the additional numeric lengths in the named Microsoft reference; AB also accepts its exact six-three printed hyphen grouping. Other versions and controls remain unverified.',
        sources: [
            'https://www.fmcsa.dot.gov/sites/fmcsa.dot.gov/files/2021-08/FMCSA_ForeignDriversLicense_Brochure-508c.pdf',
            'https://learn.microsoft.com/en-us/purview/sit-defn-canada-drivers-license-number',
        ],
    },
    'CA-NL': {
        name: 'Newfoundland and Labrador',
        pattern: /^(?:[A-Z][0-9]{9})$/,
        scope: 'FMCSA commercial-licence recording layout, without separators; other document versions and encoded fields remain unverified.',
        sources: [
            'https://www.fmcsa.dot.gov/sites/fmcsa.dot.gov/files/2021-08/FMCSA_ForeignDriversLicense_Brochure-508c.pdf',
        ],
    },
    'CA-NS': {
        name: 'Nova Scotia',
        pattern: /^(?:[A-Z][A-Z*]{4}[0-9]{9})$/,
        scope: 'FMCSA commercial-licence recording layout, without separators; other document versions and encoded fields remain unverified. Asterisks are permitted only in the explicitly documented padding positions; punctuation is not otherwise removed.',
        sources: [
            'https://www.fmcsa.dot.gov/sites/fmcsa.dot.gov/files/2021-08/FMCSA_ForeignDriversLicense_Brochure-508c.pdf',
        ],
    },
    'CA-NT': {
        name: 'Northwest Territories',
        pattern: /^(?:[0-9]{9})$/,
        scope: 'FMCSA commercial-licence recording layout, without separators; other document versions and encoded fields remain unverified.',
        sources: [
            'https://www.fmcsa.dot.gov/sites/fmcsa.dot.gov/files/2021-08/FMCSA_ForeignDriversLicense_Brochure-508c.pdf',
        ],
    },
    'CA-NU': {
        name: 'Nunavut',
        pattern: /^(?:[0-9]{5})$/,
        scope: 'FMCSA commercial-licence recording layout, without separators; other document versions and encoded fields remain unverified.',
        sources: [
            'https://www.fmcsa.dot.gov/sites/fmcsa.dot.gov/files/2021-08/FMCSA_ForeignDriversLicense_Brochure-508c.pdf',
        ],
    },
    'CA-ON': {
        name: 'Ontario',
        pattern: /^(?:[A-Z][0-9]{14})$/,
        check: ontarioDriverLicenseChecks,
        scope: 'One letter/fourteen digits, including the official final-day range 01–31. Complete encoded birth date, name correspondence and controls remain unchecked; use the unseparated recording form.',
        sources: [
            'https://www.fmcsa.dot.gov/sites/fmcsa.dot.gov/files/2021-08/FMCSA_ForeignDriversLicense_Brochure-508c.pdf',
            'https://designsystem.ontario.ca/components/preview/hint-text.html?componentPreview=true',
        ],
    },
    'CA-PE': {
        name: 'Prince Edward Island',
        pattern: /^(?:[0-9]{5,6})$/,
        scope: 'FMCSA layout plus the additional numeric lengths in the named Microsoft reference; AB also accepts its exact six-three printed hyphen grouping. Other versions and controls remain unverified.',
        sources: [
            'https://www.fmcsa.dot.gov/sites/fmcsa.dot.gov/files/2021-08/FMCSA_ForeignDriversLicense_Brochure-508c.pdf',
            'https://learn.microsoft.com/en-us/purview/sit-defn-canada-drivers-license-number',
        ],
    },
    'CA-QC': {
        name: 'Quebec',
        pattern: /^(?:[A-Z][0-9]{12})$/,
        scope: 'FMCSA commercial-licence recording layout, without separators; other document versions and encoded fields remain unverified.',
        sources: [
            'https://www.fmcsa.dot.gov/sites/fmcsa.dot.gov/files/2021-08/FMCSA_ForeignDriversLicense_Brochure-508c.pdf',
        ],
    },
    'CA-SK': {
        name: 'Saskatchewan',
        pattern: /^(?:[0-9]{8})$/,
        scope: 'FMCSA commercial-licence recording layout, without separators; other document versions and encoded fields remain unverified.',
        sources: [
            'https://www.fmcsa.dot.gov/sites/fmcsa.dot.gov/files/2021-08/FMCSA_ForeignDriversLicense_Brochure-508c.pdf',
        ],
    },
    'CA-YT': {
        name: 'Yukon',
        pattern: /^(?:[0-9]{6})$/,
        scope: 'FMCSA commercial-licence recording layout, without separators; other document versions and encoded fields remain unverified.',
        sources: [
            'https://www.fmcsa.dot.gov/sites/fmcsa.dot.gov/files/2021-08/FMCSA_ForeignDriversLicense_Brochure-508c.pdf',
        ],
    },
    CY: {
        name: 'Cyprus',
        pattern: /^(?:[0-9]{12})$/,
        scope: 'Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.',
        sources: [
            'https://learn.microsoft.com/en-us/purview/sit-defn-cyprus-drivers-license-number',
        ],
    },
    DE: {
        name: 'Germany',
        pattern: /^(?:[A-Z0-9][0-9]{2}[A-Z0-9]{6}[0-9][A-Z0-9])$/,
        scope: 'Eleven-character card-licence profile, with numeric positions 2–3 and 10. The published reference identifies a checksum, but its construction is not verified here: an incorrect control can pass this format-only profile.',
        sources: [
            'https://learn.microsoft.com/en-us/purview/sit-defn-germany-drivers-license-number',
        ],
    },
    DK: {
        name: 'Denmark',
        pattern: /^(?:[0-9]{8})$/,
        scope: 'Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.',
        sources: [
            'https://learn.microsoft.com/en-us/purview/sit-defn-denmark-drivers-license-number',
        ],
    },
    EE: {
        name: 'Estonia',
        pattern: /^(?:ET[0-9]{6})$/,
        scope: 'Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.',
        sources: [
            'https://learn.microsoft.com/en-us/purview/sit-defn-estonia-drivers-license-number',
        ],
    },
    ES: {
        name: 'Spain',
        pattern: /^(?:(?:[0-9]{8}|[XYZ][0-9]{7})[A-Z])$/,
        check: isSpanishNationalId,
        scope: 'DGT explicitly uses DNI/NIE for the driving entitlement. Current DNI/NIE control letters use MOD 23; tax-only K/L/M identifiers and older unverified licence representations are excluded.',
        sources: [
            'https://www.dgt.es/export/sites/web-DGT/.galleries/downloads/transparencia/convenios/RCN-INT202400197_10.-2024.06.20.-Convenio-con-FIRMA-SES_signed-1.pdf',
            'https://www.interior.gob.es/opencms/es/servicios-al-ciudadano/tramites-y-gestiones/dni/calculo-del-digito-de-control-del-nif-nie/',
        ],
    },
    GB: {
        name: 'Great Britain (DVLA)',
        pattern: /^(?:[A-Z][A-Z9]{4}[0-9]{6}[A-Z][A-Z9][0-9][A-Z0-9]{2})$/,
        check: britishDriverLicenseChecks,
        scope: 'Sixteen-character DVLA driver number; trailing surname padding and possible calendar birth date with female month offset are checked. Security characters, names and initials are not verified. The separate two-digit issue number is excluded; Northern Ireland uses GB-NIR.',
        sources: [
            'https://assets.publishing.service.gov.uk/media/688c6e8f6c7eb66caea94e04/ins57p-information-on-driving-licences.pdf',
        ],
    },
    'GB-NIR': {
        name: 'Northern Ireland (DVA)',
        pattern: /^(?:[0-9]{8})$/,
        scope: 'Eight-digit DVA driver number; distinct from the sixteen-character DVLA scheme and the card issue number.',
        sources: [
            'https://www.nidirect.gov.uk/articles/photocard-driving-licence-explained',
            'https://www.nidirect.gov.uk/articles/creating-licence-check-code-user-guide',
        ],
    },
    GR: {
        name: 'Greece',
        pattern: /^(?:[0-9]{9})$/,
        scope: 'Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.',
        sources: [
            'https://learn.microsoft.com/en-us/purview/sit-defn-greece-drivers-license-number',
        ],
    },
    HR: {
        name: 'Croatia',
        pattern: /^(?:[0-9]{8})$/,
        scope: 'Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.',
        sources: [
            'https://learn.microsoft.com/en-us/purview/sit-defn-croatia-drivers-license-number',
        ],
    },
    HU: {
        name: 'Hungary',
        pattern: /^(?:[A-Z]{2}[0-9]{6})$/,
        scope: 'Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.',
        sources: [
            'https://learn.microsoft.com/en-us/purview/sit-defn-hungary-drivers-license-number',
        ],
    },
    IE: {
        name: 'Ireland',
        pattern: /^(?:[0-9]{9})$/,
        scope: 'NDLS permanent driver number, field 4d on plastic cards or field 5 on paper licences. This does not validate a separately printed document serial.',
        sources: ['https://www.ndls.ie/help/faq.html'],
    },
    IT: {
        name: 'Italy',
        pattern: /^(?:[A-Z][A-Z0-9](?: |-| - )?[A-Z0-9]{7}(?: |-| - )?[A-Z])$/,
        scope: 'Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.',
        sources: [
            'https://learn.microsoft.com/en-us/purview/sit-defn-italy-drivers-license-number',
        ],
    },
    JP: {
        name: 'Japan',
        pattern: /^(?:[0-9]{12})$/,
        scope: 'Twelve-digit Microsoft reference profile; prefecture/year allocation, reissue fields and any control algorithm are not verified.',
        sources: [
            'https://learn.microsoft.com/en-us/purview/sit-defn-japan-drivers-license-number',
        ],
    },
    KR: {
        name: 'South Korea',
        pattern:
            /^(?:(?:[0-9]{2}-?[0-9]{6}-?[0-9]{2}|(?:1[1-9]|2[0-6]|28)-?[0-9]{2}-?[0-9]{6}-?[0-9]{2}))$/,
        scope: 'Microsoft reference ten/twelve-digit layouts, with optional positional hyphens. Twelve-digit regional prefixes are 11–26 or 28; encoded fields and other generations are unverified.',
        sources: [
            'https://learn.microsoft.com/en-us/purview/sit-defn-south-korea-drivers-license-number',
        ],
    },
    LT: {
        name: 'Lithuania',
        pattern: /^(?:[0-9]{8})$/,
        scope: 'Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.',
        sources: [
            'https://learn.microsoft.com/en-us/purview/sit-defn-lithuania-drivers-license-number',
        ],
    },
    LV: {
        name: 'Latvia',
        pattern: /^(?:[A-Z]{3}[0-9]{6})$/,
        scope: 'Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.',
        sources: [
            'https://learn.microsoft.com/en-us/purview/sit-defn-latvia-drivers-license-number',
        ],
    },
    MT: {
        name: 'Malta',
        pattern: /^(?:[A-Z0-9]{2} ?[0-9]{3} ?[0-9]{3})$/,
        scope: 'Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.',
        sources: [
            'https://learn.microsoft.com/en-us/purview/sit-defn-malta-drivers-license-number',
        ],
    },
    NL: {
        name: 'Netherlands',
        pattern: /^(?:[0-9]{10})$/,
        scope: 'Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.',
        sources: [
            'https://learn.microsoft.com/en-us/purview/sit-defn-netherlands-drivers-license-number',
        ],
    },
    NZ: {
        name: 'New Zealand',
        pattern: /^(?:[A-Z]{2}[0-9]{6})$/,
        scope: 'NZTA driver number only; the separate version number is excluded. Issuance and any allocation restrictions are not checked.',
        sources: ['https://nzta.govt.nz/driver-licences/driver-check/help'],
    },
    PL: {
        name: 'Poland',
        pattern: /^(?:[0-9]{5}\/[0-9]{2}\/(?:[0-9]{4}|[0-9]{7}))$/,
        scope: 'Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.',
        sources: [
            'https://learn.microsoft.com/en-us/purview/sit-defn-poland-drivers-license-number',
        ],
    },
    PT: {
        name: 'Portugal',
        pattern: /^(?:(?:[A-Z]{2}-[0-9]{5,6}|[A-Z]-(?:[0-9]{6}|[0-9]{8})) [0-9])$/,
        scope: 'Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.',
        sources: [
            'https://learn.microsoft.com/en-us/purview/sit-defn-portugal-drivers-license-number',
        ],
    },
    RO: {
        name: 'Romania',
        pattern: /^(?:[A-Z0-9][0-9]{8})$/,
        scope: 'Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.',
        sources: [
            'https://learn.microsoft.com/en-us/purview/sit-defn-romania-drivers-license-number',
        ],
    },
    SI: {
        name: 'Slovenia',
        pattern: /^(?:[0-9]{9})$/,
        scope: 'Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.',
        sources: [
            'https://learn.microsoft.com/en-us/purview/sit-defn-slovenia-drivers-license-number',
        ],
    },
    SK: {
        name: 'Slovakia',
        pattern: /^(?:[A-Z0-9][0-9]{7})$/,
        scope: 'Format-only profile published by Microsoft Purview; upper-case representation only. Complete issuer allocation, controls and other licence generations have not been verified.',
        sources: [
            'https://learn.microsoft.com/en-us/purview/sit-defn-slovakia-drivers-license-number',
        ],
    },
    'US-AK': {
        name: 'Alaska',
        pattern: /^(?:[0-9]{7})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-AL': {
        name: 'Alabama',
        pattern: /^(?:[0-9]{7,8})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: [
            'https://www.mvtrip.alabama.gov/News/ViewArticle/444',
            'https://mvr.brbpublications.com/license-formats',
        ],
    },
    'US-AR': {
        name: 'Arkansas',
        pattern: /^(?:[0-9]{9})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-AZ': {
        name: 'Arizona',
        pattern: /^(?:[A-Z][0-9]{8})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-CA': {
        name: 'California',
        pattern: /^(?:[A-Z][0-9]{7})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-CO': {
        name: 'Colorado',
        pattern: /^(?:[0-9]{9})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: [
            'https://dmv.colorado.gov/help-with-address-change-process',
            'https://mvr.brbpublications.com/license-formats',
        ],
    },
    'US-CT': {
        name: 'Connecticut',
        pattern: /^(?:[0-9]{9})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-DC': {
        name: 'District of Columbia',
        pattern: /^(?:[0-9]{7})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-DE': {
        name: 'Delaware',
        pattern: /^(?:[0-9]{1,7})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-FL': {
        name: 'Florida',
        pattern: /^(?:[A-Z][0-9]{12})$/,
        scope: 'Randomized modern and earlier numbers share this layout; do not universally infer a birth date or impose the former personal-data encoding.',
        sources: [
            'https://www.flhsmv.gov/pdf/courts/utc/utccombinedmanual.pdf',
            'https://www.flsenate.gov/Laws/Statutes/2026/Chapter322/All',
            'https://mvr.brbpublications.com/license-formats',
        ],
    },
    'US-GA': {
        name: 'Georgia',
        pattern: /^(?:[0-9]{9})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-HI': {
        name: 'Hawaii',
        pattern: /^(?:H[0-9]{8})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-IA': {
        name: 'Iowa',
        pattern: /^(?:[0-9]{3}[A-Z]{2}[0-9]{4})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-ID': {
        name: 'Idaho',
        pattern: /^(?:[A-Z]{2}[0-9]{6}[A-Z])$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-IL': {
        name: 'Illinois',
        pattern: /^(?:[A-Z][0-9]{11})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-IN': {
        name: 'Indiana',
        pattern: /^(?:[0-9]{10})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: [
            'https://www.in.gov/dA/76af20a530/mybmv-create-account.pdf?language_id=1',
            'https://mvr.brbpublications.com/license-formats',
        ],
    },
    'US-KS': {
        name: 'Kansas',
        pattern: /^(?:(?:K[0-9]{8}|[0-9]{9}))$/,
        scope: 'Includes both K/eight-digit and nine-digit forms documented by the revenue service.',
        sources: [
            'https://www.ksrevenue.gov/courts/downloads/CompiledDoc.pdf?v1=',
            'https://mvr.brbpublications.com/license-formats',
        ],
    },
    'US-KY': {
        name: 'Kentucky',
        pattern: /^(?:[A-Z][0-9]{8})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-LA': {
        name: 'Louisiana',
        pattern: /^(?:0[0-9]{8})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-MA': {
        name: 'Massachusetts',
        pattern: /^(?:(?:SA[0-9]{7}|S[0-9]{8}))$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-MD': {
        name: 'Maryland',
        pattern: /^(?:(?:[A-Z][0-9]{12}|MD[0-9]{11}))$/,
        scope: 'Both the legacy letter/twelve-digit licence number and MD/eleven-digit customer identifier accepted by the official driver-record service.',
        sources: [
            'https://egov.maryland.gov/mva/idvr/support/userguide',
            'https://mvr.brbpublications.com/license-formats',
        ],
    },
    'US-ME': {
        name: 'Maine',
        pattern: /^(?:[0-9]{7})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: [
            'https://apps1.web.maine.gov/cgi-bin/bmv/drc/step1.pl',
            'https://mvr.brbpublications.com/license-formats',
        ],
    },
    'US-MI': {
        name: 'Michigan',
        pattern: /^(?:[A-Z][0-9]{12})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-MN': {
        name: 'Minnesota',
        pattern: /^(?:[A-Z][0-9]{12})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-MO': {
        name: 'Missouri',
        pattern: /^(?:[A-Z][0-9]{9})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-MS': {
        name: 'Mississippi',
        pattern: /^(?:[0-9]{9})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-MT': {
        name: 'Montana',
        pattern: /^(?:(?:[A-Z]{3}[0-9]{10}|[0-9]{13}))$/,
        scope: 'Reference lists three-letter/ten-digit and legacy thirteen-digit forms; other historical versions remain unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-NC': {
        name: 'North Carolina',
        pattern: /^(?:[0-9]{12})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-ND': {
        name: 'North Dakota',
        pattern: /^(?:[A-Z]{3}[0-9]{6})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-NE': {
        name: 'Nebraska',
        pattern: /^(?:[A-Z][0-9]{8})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-NH': {
        name: 'New Hampshire',
        pattern: /^(?:(?:[A-Z]{3}[0-9]{8}|[0-9]{2}[A-Z]{3}[0-9]{5}))$/,
        scope: "Includes the reference's pre-October-2017 and later shapes; personal-data encodings are unchecked.",
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-NJ': {
        name: 'New Jersey',
        pattern: /^(?:[A-Z][0-9]{14})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-NM': {
        name: 'New Mexico',
        pattern: /^(?:[0-9]{9})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-NV': {
        name: 'Nevada',
        pattern: /^(?:[0-9]{12})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-NY': {
        name: 'New York',
        pattern: /^(?:[0-9]{9})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: [
            'https://dmv.ny.gov/transaction-message/information-about-transaction-entries',
            'https://mvr.brbpublications.com/license-formats',
        ],
    },
    'US-OH': {
        name: 'Ohio',
        pattern: /^(?:[A-Z]{2}[0-9]{6})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-OK': {
        name: 'Oklahoma',
        pattern: /^(?:[A-Z][0-9]{9})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-OR': {
        name: 'Oregon',
        pattern: /^(?:(?:[A-Z][0-9]{6}|[0-9]{7}))$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-PA': {
        name: 'Pennsylvania',
        pattern: /^(?:[0-9]{8})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: [
            'https://www.pa.gov/agencies/dmv/faqs/driver-licensing-faqs/find-your-drivers-license-photo-id-number',
            'https://mvr.brbpublications.com/license-formats',
        ],
    },
    'US-RI': {
        name: 'Rhode Island',
        pattern: /^(?:(?:[0-9]{7,8}|V[0-9]{6}))$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-SC': {
        name: 'South Carolina',
        pattern: /^(?:[0-9]{6,11})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-SD': {
        name: 'South Dakota',
        pattern: /^(?:[0-9]{8})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-TN': {
        name: 'Tennessee',
        pattern: /^(?:[0-9]{7,9})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-TX': {
        name: 'Texas',
        pattern: /^(?:[0-9]{8})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-UT': {
        name: 'Utah',
        pattern: /^(?:[0-9]{4,10})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-VA': {
        name: 'Virginia',
        pattern: /^(?:[A-Z][0-9]{8})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-VT': {
        name: 'Vermont',
        pattern: /^(?:(?:[0-9]{8}|[0-9]{7}A))$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-WA': {
        name: 'Washington',
        pattern: /^(?:WDL[A-Z0-9]{9})$/,
        scope: 'Current WDL-prefixed numbers only; legacy personal-data formats and their controls are not implemented.',
        sources: [
            'https://lcb.wa.gov/sites/default/files/publications/licensing/RVP/RVP_Trainers-Guide-Korean_April%2014%202020.pdf',
            'https://mvr.brbpublications.com/license-formats',
        ],
    },
    'US-WI': {
        name: 'Wisconsin',
        pattern: /^(?:[A-Z][0-9]{13})$/,
        scope: 'Fourteen-character reference profile; other generations and personal-data controls remain unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-WV': {
        name: 'West Virginia',
        pattern: /^(?:(?:[A-Z][0-9]{6}|[A-Z]{2}[0-9]{5}))$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
    'US-WY': {
        name: 'Wyoming',
        pattern: /^(?:[0-9]{9})$/,
        scope: 'Documented number layout only; other historical versions, allocation rules and personal-data controls are unverified.',
        sources: ['https://mvr.brbpublications.com/license-formats'],
    },
} as const satisfies Readonly<Record<string, DriverLicenseRule>>;

/** Exact country or qualified issuing-jurisdiction codes with an implemented licence profile. */
export type DriverLicenseJurisdiction = keyof typeof DRIVER_LICENSE_RULES;
