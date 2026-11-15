// 9 digits plus 2 dashes (format: XXX-XX-XXXX)
const SSN_LENGTH = 9 + 2;
const SSN_REGEX = /^\d{3}-\d{2}-\d{4}$/;

/**
 * Checks a US Social Security number against the implemented format and rules.
 *
 * Trims leading and trailing ECMAScript whitespace and line terminators using
 * String.prototype.trim(), including tabs, newlines, nonbreaking spaces, and
 * byte-order marks. Internal whitespace and zero-width spaces are not removed.
 * The trimmed value must contain exactly eleven characters in XXX-XX-XXXX
 * format, using ASCII digits and hyphens. Leading zeros and the caller's original
 * string are preserved. Alternative separators, non-ASCII digits, and
 * unhyphenated input are rejected.
 * The first group must be 001–899 except 666, the second 01–99, and the third
 * 0001–9999. As an extra implementation rule, all nine digits cannot be identical.
 * The format check guarantees group widths before their values are inspected.
 *
 * This checks local structure and exclusions only. It performs no checksum or
 * registry lookup and does not confirm issuance, historical allocation, the
 * holder's identity, or active status. Input must be a string; runtime type
 * validation is not provided.
 *
 * @param ssn - Complete hyphenated SSN string, optionally padded with whitespace.
 * @returns `true` when the trimmed value passes the format, group-value, and
 * repeated-digit checks; otherwise, `false`, including whitespace-only input.
 * @throws {TypeError} If a runtime input does not support trim() or subsequent
 * required string operations. Runtime types are not checked.
 *
 * @example
 * ```ts
 * // Synthetic format examples; passing does not establish issuance.
 * isValidUsSsn('001-01-0001'); // true
 * isValidUsSsn('899-99-9998'); // true
 * isValidUsSsn('000-01-0001'); // false (first group is zero)
 * isValidUsSsn('666-01-0001'); // false (excluded first group)
 * isValidUsSsn('900-01-0001'); // false (first group is 900 or higher)
 * isValidUsSsn('001-00-0001'); // false (second group is zero)
 * isValidUsSsn('001-01-0000'); // false (third group is zero)
 * isValidUsSsn('111-11-1111'); // false (all nine digits are identical)
 * isValidUsSsn('001010001'); // false (hyphens are required)
 * isValidUsSsn(' 001-01-0001 '); // true (surrounding whitespace is trimmed)
 * isValidUsSsn('\t001-01-0001\n'); // true (surrounding tabs/newlines are trimmed)
 * isValidUsSsn('001- 01-0001'); // false (internal whitespace remains)
 * isValidUsSsn('\u200b001-01-0001'); // false (zero-width space is not trimmed)
 * isValidUsSsn(''); // false
 * ```
 */
export function isValidUsSsn(ssn: string): boolean {
    const trimmedSsn = ssn.trim();

    // check the length first
    if (trimmedSsn.length !== SSN_LENGTH) {
        return false;
    }

    // check the format using the regex
    if (!SSN_REGEX.test(trimmedSsn)) {
        return false;
    }

    const firstPart = trimmedSsn.slice(0, 3);
    const secondPart = trimmedSsn.slice(4, 6);
    const thirdPart = trimmedSsn.slice(7);

    // check the invalid values of the first parts
    if (firstPart === '000' || firstPart === '666' || Number(firstPart) >= 900) {
        return false;
    }

    // check the invalid values of the second part
    if (secondPart === '00') {
        return false;
    }

    // check the invalid values of the third part
    if (thirdPart === '0000') {
        return false;
    }

    // check for repeated digits 0-9 for all of the string
    for (let i = 0; i <= 9; i++) {
        const digit = i.toString();
        if (
            trimmedSsn
                .split('-')
                .join('')
                .split('')
                .every((char) => char === digit)
        ) {
            return false;
        }
    }

    return true;
}
