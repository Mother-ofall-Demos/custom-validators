import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';

const VIN_LENGTH = 17;
const EXCLUDED_CHARACTERS = ['I', 'O', 'Q'];
const ALPHABET_TO_DIGIT: Record<string, number> = {
    ['A']: 1,
    ['B']: 2,
    ['C']: 3,
    ['D']: 4,
    ['E']: 5,
    ['F']: 6,
    ['G']: 7,
    ['H']: 8,
    ['J']: 1,
    ['K']: 2,
    ['L']: 3,
    ['M']: 4,
    ['N']: 5,
    ['P']: 7,
    ['R']: 9,
    ['S']: 2,
    ['T']: 3,
    ['U']: 4,
    ['V']: 5,
    ['W']: 6,
    ['X']: 7,
    ['Y']: 8,
    ['Z']: 9,
};
const POSITIONAL_WEIGHTS = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];

/**
 * Checks a Vehicle Identification Number's format and weighted modulo-11 checksum.
 *
 * Requires seventeen characters after trimming, using uppercase VIN letters excluding I, O and
 * Q, and decimal digits. Uses the positional transliteration/weighted MOD 11 check with X for a
 * control of ten. Leading zeros are preserved. Interior separators, lowercase and Unicode
 * lookalikes fail. Does not check regional checksum applicability, allocation, registration,
 * vehicle existence or ownership.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param vin - Complete 17-character uppercase VIN including its ninth-position check digit.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidVin('1G4AH59H45G118341'); // true
 * isValidVin('1M8GDM9AXKP042788'); // true (X represents remainder ten)
 * isValidVin('1M8GDM9A0KP042788'); // false (checksum)
 * isValidVin('1M8GDM9AIKP042788'); // false (I is excluded)
 * isValidVin('1m8gdm9axkp042788'); // false (no case conversion)
 * isValidVin('1M8GDM9AXKP04278'); // false (16 characters)
 * isValidVin(' 1M8GDM9AXKP042788 '); // true (surrounding whitespace is trimmed)
 * isValidVin('00000000000000000'); // true (synthetic checksum example)
 * isValidVin(''); // false
 * ```
 */
export function isValidVin(vin: string): boolean {
    const normalizedVin = normalizeString(vin);
    if (normalizedVin === null) {
        return false;
    }

    // check the length here
    if (normalizedVin.length !== VIN_LENGTH) {
        return false;
    }

    // check for excluded characters here
    for (const char of normalizedVin) {
        if (EXCLUDED_CHARACTERS.includes(char)) {
            return false;
        }
    }

    // exchange chars with their corresponding digits here
    const vinDigits = normalizedVin.split('').map((char) => {
        if (ALPHABET_TO_DIGIT[char] !== undefined) {
            return ALPHABET_TO_DIGIT[char];
        }
        return parseInt(char, 10);
    });

    // apply positional weights
    const weightedSum = vinDigits.reduce((sum, digit, index) => {
        return sum + digit * POSITIONAL_WEIGHTS[index]!;
    }, 0);

    const checkDigit = normalizedVin[8] === 'X' ? 10 : parseInt(normalizedVin[8]!, 10);
    return weightedSum % 11 === checkDigit;
}
