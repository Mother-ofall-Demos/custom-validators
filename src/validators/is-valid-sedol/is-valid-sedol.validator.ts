const SEDOL_LENGTH = 7;
const SEDOL_REGEX = /^(?:[0-9]{6}|[B-DF-HJ-NP-TV-Z][0-9B-DF-HJ-NP-TV-Z]{5})[0-9]$/;
const SEDOL_WEIGHTS = [1, 3, 1, 7, 3, 9, 1];

/**
 * Checks a SEDOL security identifier's implemented format and checksum.
 *
 * Requires exactly seven ASCII characters: either seven digits, or an uppercase
 * consonant followed by five digits/consonants and a final numeric check digit.
 * Letters A, E, I, O and U are excluded; Y is allowed. A numeric first character
 * requires an entirely numeric payload. Digits have values 0–9; letters use
 * base-36 values A=10 through Z=35. The complete string receives weights
 * 1, 3, 1, 7, 3, 9, 1, and its weighted sum must be divisible by ten.
 *
 * Does not trim whitespace, remove separators, convert lowercase or normalize
 * Unicode. Leading zeros and the original string are preserved; only individual
 * characters are converted to numeric values. Checks structure and mathematical
 * consistency without checking allocation, registration or security existence.
 * An all-zero identifier passes the checksum.
 *
 * Runtime type validation is not performed. Matching boxed strings and objects
 * with length 7, suitable string conversion and iterable character values can
 * pass. Other non-string runtime inputs may return false or throw.
 *
 * @param sedol - Complete seven-character ASCII SEDOL including its numeric check digit.
 * @returns True when the implemented format and checksum pass; otherwise, false
 * for string inputs, including an empty string.
 * @throws {TypeError} If input is null or undefined, runtime input or character
 * conversion fails when required, or a matching runtime input cannot be iterated.
 * @throws If custom property access, string conversion or iteration hooks throw;
 * their errors propagate unchanged.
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
 * isValidSedol(' 0263494 '); // false (no trimming)
 * isValidSedol('０263494'); // false (non-ASCII digit)
 * isValidSedol(''); // false
 * ```
 */
export function isValidSedol(sedol: string): boolean {
    if (sedol.length !== SEDOL_LENGTH) {
        return false;
    }
    if (!SEDOL_REGEX.test(sedol)) {
        return false;
    }

    const checksum = [...sedol].reduce(
        (sum, character, index) => sum + parseInt(character, 36) * SEDOL_WEIGHTS[index]!,
        0
    );

    return checksum % 10 === 0;
}
