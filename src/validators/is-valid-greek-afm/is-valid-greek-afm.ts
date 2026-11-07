import { weightedModulus } from '../../utilities/weighted-modulus/weighted-modulus.utility.ts';

const GREEK_AFM_PREFIXES = ['EL', 'GR'];
const GREEK_AFM_WEIGHTS = [256, 128, 64, 32, 16, 8, 4, 2] as const;

/**
 * Checks a Greek tax identification number (AFM) using its format and checksum.
 *
 * Accepts exactly nine ASCII digits, optionally preceded by EL or GR in any
 * letter case. Only a recognized prefix is removed; whitespace and separators
 * are not normalized. Leading zeros are preserved, but nine zeros are rejected.
 * The first eight digits use descending powers-of-two weights; the remainder
 * modulo 11, then modulo 10, must equal the final digit.
 *
 * This checks local mathematical validity only, not taxpayer registration,
 * activity, or VAT eligibility. Input must be a string; runtime type validation
 * is not performed.
 *
 * @param afm - Nine-digit AFM, optionally prefixed by case-insensitive EL or GR.
 * @returns `true` if the nonzero AFM has the required format and checksum;
 * otherwise, `false`.
 * @throws {TypeError} If a non-string input lacks the required string methods.
 *
 * @example
 * ```ts
 * isValidGreekAfm('094259216'); // true
 * isValidGreekAfm('EL094259216'); // true
 * isValidGreekAfm('gr094259216'); // true
 * isValidGreekAfm('094259217'); // false (checksum)
 * isValidGreekAfm('XX094259216'); // false (unknown prefix)
 * isValidGreekAfm('000000000'); // false
 * isValidGreekAfm(''); // false
 * ```
 */
export function isValidGreekAfm(afm: string): boolean {
    let destructuredAfm = afm;

    // check if has a valid Greek AFM prefix
    // if has a prefix, remove it for further validation
    const afmPrefix = afm.slice(0, 2).toUpperCase();
    if (GREEK_AFM_PREFIXES.includes(afmPrefix)) {
        destructuredAfm = afm.slice(2);
    }

    if (
        destructuredAfm.length !== 9 ||
        /[^0-9]/.test(destructuredAfm) ||
        destructuredAfm === '000000000'
    ) {
        return false;
    }

    const checkDigit = weightedModulus(destructuredAfm.slice(0, 8), GREEK_AFM_WEIGHTS, 11) % 10;
    return checkDigit === Number(destructuredAfm.charAt(8));
}
