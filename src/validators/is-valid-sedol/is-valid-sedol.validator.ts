import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';

const SEDOL_LENGTH = 7;
const SEDOL_REGEX = /^(?:[0-9]{6}|[B-DF-HJ-NP-TV-Z][0-9B-DF-HJ-NP-TV-Z]{5})[0-9]$/;
const SEDOL_WEIGHTS = [1, 3, 1, 7, 3, 9, 1];

/**
 * Checks a SEDOL security identifier's implemented format and checksum.
 *
 * Requires seven characters after trimming: either six digits or an uppercase consonant followed
 * by five uppercase consonants/digits, then a numeric control. Uses weights 1, 3, 1, 7, 3, 9, 1
 * and base-36 character values, requiring a multiple of ten. Leading zeros are preserved.
 * Lowercase, vowels, interior whitespace and separators fail. Does not establish allocation,
 * issuance or security existence.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param sedol - Complete seven-character ASCII SEDOL including its numeric check digit.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidSedol('0263494'); // true (numeric format; leading zero preserved)
 * isValidSedol('2046251'); // true
 * isValidSedol('B0WNLY7'); // true (uppercase consonants and digits)
 * isValidSedol('Y000006'); // true (Y is allowed; synthetic checksum example)
 * isValidSedol('0000000'); // true (synthetic checksum example)
 * isValidSedol('0263495'); // false (checksum)
 * isValidSedol('B0WNLY8'); // false (checksum)
 * isValidSedol('0B00007'); // false (numeric first character with a later letter)
 * isValidSedol('A000000'); // false (vowel)
 * isValidSedol('b0wnly7'); // false (no case conversion)
 * isValidSedol('B0WNLYX'); // false (numeric check digit required)
 * isValidSedol('026349'); // false (too short)
 * isValidSedol('026-3494'); // false (separators are not removed)
 * isValidSedol(' 0263494 '); // true (surrounding whitespace is trimmed)
 * isValidSedol('０263494'); // false (non-ASCII digit)
 * isValidSedol(''); // false
 * ```
 */
export function isValidSedol(sedol: string): boolean {
    const normalizedSedol = normalizeString(sedol);
    if (normalizedSedol === null) {
        return false;
    }

    if (normalizedSedol.length !== SEDOL_LENGTH) {
        return false;
    }
    if (!SEDOL_REGEX.test(normalizedSedol)) {
        return false;
    }

    const checksum = [...normalizedSedol].reduce(
        (sum, character, index) => sum + parseInt(character, 36) * SEDOL_WEIGHTS[index]!,
        0
    );

    return checksum % 10 === 0;
}
