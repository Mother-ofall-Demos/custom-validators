import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
import { greekAfmChecksum } from '../../utilities/greek-afm-checksum/greek-afm-checksum.utility.ts';

const GREEK_AFM_PREFIXES = ['EL', 'GR'];

/**
 * Checks a Greek tax identification number (AFM) using its format and checksum.
 *
 * Accepts nine ASCII digits after trimming, optionally prefixed by EL or GR in either case.
 * Removes only that recognized prefix and rejects nine zeros. Leading zeros are preserved. Uses
 * the shared MOD 11 then MOD 10 AFM control. Interior whitespace, separators and Unicode digits
 * fail. Does not confirm registration, activity or VAT eligibility.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param afm - Nine-digit AFM, optionally prefixed by case-insensitive EL or GR.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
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
    const normalizedAfm = normalizeString(afm);
    if (normalizedAfm === null) {
        return false;
    }

    let destructuredAfm = normalizedAfm;

    // check if has a valid Greek AFM prefix
    // if has a prefix, remove it for further validation
    const afmPrefix = normalizedAfm.slice(0, 2).toUpperCase();
    if (GREEK_AFM_PREFIXES.includes(afmPrefix)) {
        destructuredAfm = normalizedAfm.slice(2);
    }

    if (
        destructuredAfm.length !== 9 ||
        /[^0-9]/.test(destructuredAfm) ||
        destructuredAfm === '000000000'
    ) {
        return false;
    }

    return greekAfmChecksum(destructuredAfm);
}
