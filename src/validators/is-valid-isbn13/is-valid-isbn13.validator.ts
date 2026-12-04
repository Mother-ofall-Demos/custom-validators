const ISBN_SEPARATOR = '-';
const ISBN_LENGTH_WITHOUT_SEPARATOR = 13;

/**
 * Checks an ISBN-13's implemented format and modulo-10 checksum.
 *
 * Removes every ASCII hyphen, wherever it appears, then requires thirteen ASCII
 * digits. Separator positions and counts are not validated. The first twelve
 * digits receive alternating weights 1 and 3 from the left; the final check digit
 * receives weight 1. The weighted total must be divisible by ten.
 *
 * Does not trim whitespace, remove spaces or normalize Unicode. Leading zeros
 * and the original input are preserved. ISBN-10 strings and alphabetic check
 * characters are unsupported. ISBN-specific prefixes, registration groups,
 * publisher ranges and assignment to an actual publication are not checked;
 * an all-zero value passes the checksum.
 * Input must be a string; runtime type validation is not performed, and matching
 * boxed strings can pass.
 *
 * @param isbn - Complete ISBN-13 including its check digit, with optional ASCII hyphens.
 * @returns True when the normalized format and checksum pass; otherwise, false
 * for string inputs.
 * @throws {TypeError} If a runtime input or an intermediate result does not support
 * required operations, such as a missing/non-callable split or join method, or null
 * or undefined input.
 * @throws If a runtime input's custom property access, methods or string conversion throw.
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
 * isValidIsbn13(' 9780306406157 '); // false (no whitespace trimming)
 * isValidIsbn13('0306406152'); // false (ISBN-10)
 * isValidIsbn13(''); // false
 * ```
 */
export function isValidIsbn13(isbn: string): boolean {
    // Remove any separators from the ISBN
    const cleanIsbnStr = isbn.split(ISBN_SEPARATOR).join('');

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
