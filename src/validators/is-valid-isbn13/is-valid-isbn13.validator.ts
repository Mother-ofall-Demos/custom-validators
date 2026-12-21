import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';

const ISBN_SEPARATOR = '-';
const ISBN_LENGTH_WITHOUT_SEPARATOR = 13;

/**
 * Checks an ISBN-13's implemented format and modulo-10 checksum.
 *
 * After trimming, removes every ASCII hyphen and requires thirteen ASCII digits. Uses
 * alternating payload weights 1 and 3 and the final control digit to require a multiple of ten.
 * Leading zeros are preserved. Interior spaces and other separators are not removed. Does not
 * require a 978/979 prefix or establish ISBN allocation, registration, publication or existence.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param isbn - Complete ISBN-13 including its check digit, with optional ASCII hyphens.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidIsbn13('9780306406157'); // true
 * isValidIsbn13('978-0-306-40615-7'); // true
 * isValidIsbn13('--9780306406157--'); // true (hyphen positions are not checked)
 * isValidIsbn13('0000000000000'); // true (synthetic checksum example)
 * isValidIsbn13('1234567890128'); // true (synthetic; prefix is not checked)
 * isValidIsbn13('9780306406158'); // false (checksum)
 * isValidIsbn13('978030640615X'); // false (alphabetic check character)
 * isValidIsbn13('978 0 306 40615 7'); // false (spaces are not removed)
 * isValidIsbn13(' 9780306406157 '); // true (surrounding whitespace is trimmed)
 * isValidIsbn13('0306406152'); // false (ISBN-10)
 * isValidIsbn13(''); // false
 * ```
 */
export function isValidIsbn13(isbn: string): boolean {
    const normalizedIsbn = normalizeString(isbn);
    if (normalizedIsbn === null) {
        return false;
    }

    // Remove any separators from the ISBN
    const cleanIsbnStr = normalizedIsbn.split(ISBN_SEPARATOR).join('');

    // ISBN-13 must be 13 characters long
    if (cleanIsbnStr.length !== ISBN_LENGTH_WITHOUT_SEPARATOR) {
        return false;
    }

    // Calculate the checksum for ISBN-13
    let sum = 0;
    for (let i = 0; i < 12; i++) {
        const digit = parseInt(cleanIsbnStr[i]!, 10);
        if (isNaN(digit)) {
            return false;
        }
        sum += (i % 2 === 0 ? 1 : 3) * digit;
    }

    const checkDigit = parseInt(cleanIsbnStr[12]!, 10);
    if (isNaN(checkDigit)) {
        return false;
    }

    return (sum + checkDigit) % 10 === 0;
}
