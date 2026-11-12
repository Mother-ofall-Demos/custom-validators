const ABA_NUMBER_LENGTH = 9;
const MULTIPLIERS = [3, 7, 1];

/**
 * Checks an ABA routing number's nine ASCII digits and 3-7-1 checksum.
 *
 * Requires a string of exactly nine digits, preserving leading zeros. No
 * normalization is performed: whitespace, separators, letters, and non-ASCII
 * digits are rejected. Digits are weighted by 3, 7, and 1 in repeating order;
 * their weighted sum must be divisible by ten.
 *
 * Prefix eligibility, assignment, institution existence, and active status are
 * not checked. An all-zero string passes the mathematical checksum.
 *
 * @param abaNumber - Complete nine-digit routing-number string to check.
 * @returns `true` when the length, ASCII digits, and checksum pass; otherwise,
 * `false`.
 * @throws {TypeError} If a non-string runtime input causes access to required
 * string properties or methods to fail, such as null, undefined, or a value
 * with length nine but no callable split method. Runtime types are not checked;
 * some non-string values instead return false at the length check.
 *
 * @example
 * ```ts
 * isValidAbaRouting('021000021'); // true
 * isValidAbaRouting('021000022'); // false (checksum)
 * isValidAbaRouting('21000021'); // false (missing leading zero)
 * isValidAbaRouting('021-000-021'); // false (separators are not removed)
 * isValidAbaRouting('000000000'); // true (synthetic; no assignment lookup)
 * isValidAbaRouting(''); // false
 * ```
 */
export function isValidAbaRouting(abaNumber: string): boolean {
    if (abaNumber.length !== ABA_NUMBER_LENGTH) {
        return false;
    }

    const numbers = abaNumber.split('').map((number) => parseInt(number, 10));
    if (numbers.some(isNaN)) {
        return false;
    }

    const initialValue = 0;
    const sum = numbers.reduce(
        (accumulator, currentNumber, index) =>
            accumulator + currentNumber * MULTIPLIERS[index % MULTIPLIERS.length]!,
        initialValue
    );

    return sum % 10 === 0;
}
