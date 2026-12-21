import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';

const ABA_NUMBER_LENGTH = 9;
const MULTIPLIERS = [3, 7, 1];

/**
 * Checks an ABA routing number's nine ASCII digits and 3-7-1 checksum.
 *
 * Requires exactly nine ASCII decimal digits after trimming and a remainder of zero for the
 * repeating 3, 7, 1 weighted sum modulo ten. Leading zeros and all-zero values are supported.
 * Does not check assigned routing prefixes, registration, account existence or bank activity.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param abaNumber - Complete nine-digit routing-number string to check.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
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
    const normalizedAbaNumber = normalizeString(abaNumber);
    if (normalizedAbaNumber === null) {
        return false;
    }

    if (normalizedAbaNumber.length !== ABA_NUMBER_LENGTH) {
        return false;
    }

    const numbers = normalizedAbaNumber.split('').map((number) => parseInt(number, 10));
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
