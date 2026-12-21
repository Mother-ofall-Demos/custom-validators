import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';

const ISBN_SEPARATOR = '-';
const ISBN_LENGTH_WITHOUT_SEPARATOR = 10;

/**
 * Checks an ISBN-10's implemented format and modulo-11 checksum.
 *
 * After trimming, removes every ASCII hyphen and requires ten characters: nine ASCII digits and
 * a final ASCII digit or uppercase X. Uses descending positional weights modulo eleven. Leading
 * zeros are preserved. Interior spaces and other separators are not removed; lowercase x and
 * Unicode digits fail. Does not check ISBN allocation, registration, publication or existence.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param isbn - Complete ISBN-10 including its check character, with optional ASCII hyphens.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidIsbn10('0306406152'); // true
 * isValidIsbn10('0-306-40615-2'); // true
 * isValidIsbn10('0-8044-2957-X'); // true (uppercase X check character)
 * isValidIsbn10('--0306406152--'); // true (hyphen positions are not checked)
 * isValidIsbn10('0000000000'); // true (synthetic checksum example)
 * isValidIsbn10('0306406153'); // false (checksum)
 * isValidIsbn10('080442957x'); // false (no case conversion)
 * isValidIsbn10('0 306 40615 2'); // false (spaces are not removed)
 * isValidIsbn10('9780306406157'); // false (ISBN-13)
 * isValidIsbn10(''); // false
 * ```
 */
export function isValidIsbn10(isbn: string): boolean {
    const normalizedIsbn = normalizeString(isbn);
    if (normalizedIsbn === null) {
        return false;
    }

    // Remove any separators from the ISBN
    const cleanIsbnStr = normalizedIsbn.split(ISBN_SEPARATOR).join('');

    // ISBN-10 must be 10 characters long
    if (cleanIsbnStr.length !== ISBN_LENGTH_WITHOUT_SEPARATOR) {
        return false;
    }

    // Calculate the checksum for ISBN-10
    let sum = 0;
    for (let i = 0; i < 9; i++) {
        const digit = parseInt(cleanIsbnStr[i]!, 10);
        if (isNaN(digit)) {
            return false;
        }
        sum += (10 - i) * digit;
    }

    // Check the last character
    const lastChar = cleanIsbnStr[9];
    sum += lastChar === 'X' ? 10 : parseInt(lastChar!, 10);

    return sum % 11 === 0;
}
