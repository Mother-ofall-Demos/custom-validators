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
 * Requires exactly 17 uppercase ASCII letters or digits, excluding I, O, and Q.
 * The ninth character must be a check digit from 0 to 9, or X for remainder ten.
 * Does not trim whitespace, remove separators, convert lowercase, or normalize
 * Unicode characters. Leading zeros are preserved.
 *
 * Letters use the VIN transliteration table. Positional weights are applied to
 * all characters, with weight zero for the ninth position; the sum modulo eleven
 * must match the check digit. This rule is always required, so VINs that do not
 * use this check-digit convention are unsupported.
 *
 * Manufacturer assignments, model-year codes, plant codes, and serial-number
 * field restrictions are not checked. Passing does not establish vehicle existence,
 * issuance, authenticity, or history. An all-zero string passes the checksum.
 * Input must be a string; runtime type validation is not performed.
 *
 * @param vin - Complete 17-character uppercase VIN including its ninth-position check digit.
 * @returns `true` if the required length, characters, and checksum pass; otherwise, `false`.
 * @throws {TypeError} If a non-string input causes access to required properties,
 * iteration, or string methods to fail at runtime, such as null or undefined.
 *
 * @example
 * ```ts
 * isValidVin('1G4AH59H45G118341'); // true
 * isValidVin('1M8GDM9AXKP042788'); // true (X represents remainder ten)
 * isValidVin('1M8GDM9A0KP042788'); // false (checksum)
 * isValidVin('1M8GDM9AIKP042788'); // false (I is excluded)
 * isValidVin('1m8gdm9axkp042788'); // false (no case conversion)
 * isValidVin('1M8GDM9AXKP04278'); // false (16 characters)
 * isValidVin(' 1M8GDM9AXKP042788 '); // false (whitespace is not removed)
 * isValidVin('00000000000000000'); // true (synthetic checksum example)
 * isValidVin(''); // false
 * ```
 */
export function isValidVin(vin: string): boolean {
    // check the length here
    if (vin.length !== VIN_LENGTH) {
        return false;
    }

    // check for excluded characters here
    for (const char of vin) {
        if (EXCLUDED_CHARACTERS.includes(char)) {
            return false;
        }
    }

    // exchange chars with their corresponding digits here
    const vinDigits = vin.split('').map((char) => {
        if (ALPHABET_TO_DIGIT[char] !== undefined) {
            return ALPHABET_TO_DIGIT[char];
        }
        return parseInt(char, 10);
    });

    // apply positional weights
    const weightedSum = vinDigits.reduce((sum, digit, index) => {
        return sum + digit * POSITIONAL_WEIGHTS[index]!;
    }, 0);

    const checkDigit = vin[8] === 'X' ? 10 : parseInt(vin[8]!, 10);
    return weightedSum % 11 === checkDigit;
}
