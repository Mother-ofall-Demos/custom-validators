const ISBN_SEPARATOR = '-';
const ISBN_LENGTH_WITHOUT_SEPARATOR = 10;

/**
 * Checks an ISBN-10's implemented format and modulo-11 checksum.
 *
 * Removes every ASCII hyphen, wherever it appears, then requires nine ASCII
 * digits followed by an ASCII digit or uppercase X representing ten. Separator
 * positions are not validated. The first nine digits receive weights 10 through
 * 2; the final character receives weight 1. The total must be divisible by 11.
 *
 * Does not trim whitespace, remove spaces, convert lowercase x or normalize
 * Unicode. Leading zeros and the original input are preserved. ISBN-13 values
 * are unsupported. Registration groups, publisher ranges and assignment to an
 * actual publication are not checked; an all-zero value passes the checksum.
 * Input must be a string; runtime type validation is not performed, and matching
 * boxed strings can pass.
 *
 * @param isbn - Complete ISBN-10 including its check character, with optional ASCII hyphens.
 * @returns True when the normalized format and checksum pass; otherwise, false
 * for string inputs.
 * @throws {TypeError} If a runtime input lacks a callable split method, or its
 * split result lacks a callable join method, including for null or undefined input.
 * @throws If a runtime input's custom property access, methods or string conversion throw.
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
    // Remove any separators from the ISBN
    const cleanIsbnStr = isbn.split(ISBN_SEPARATOR).join('');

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
