/**
 * Calculates an uppercase MOD 26 letter with alternating digit substitutions.
 * Even input positions use the supplied substitution table; odd positions use
 * the digit itself. Requires ten nonnegative safe integer substitution values.
 * This is the Cyprus VAT transformation; identifier format is checked separately.
 *
 * @param input - Nonempty ASCII digit payload without its check letter.
 * @param substitutions - Values for digits 0 through 9 at even positions.
 * @returns A–Z, or an empty string for malformed input or substitution parameters.
 * @example
 * ```ts
 * substitutionMod26('10259033', [1, 0, 5, 7, 9, 13, 15, 17, 19, 21]); // 'P'
 * substitutionMod26('x', [1, 0, 5, 7, 9, 13, 15, 17, 19, 21]); // ''
 * ```
 */
export function substitutionMod26(input: string, substitutions: readonly number[]): string {
    if (
        !input.length ||
        substitutions.length !== 10 ||
        substitutions.some((value) => !Number.isSafeInteger(value) || value < 0)
    ) {
        return '';
    }
    let sum = 0;
    for (let index = 0; index < input.length; index++) {
        const digit = input.charCodeAt(index) - 48;
        if (digit < 0 || digit > 9) {
            return '';
        }
        const value = index % 2 === 0 ? substitutions[digit] : digit;
        if (value === undefined) {
            return '';
        }
        sum = (sum + (value % 26)) % 26;
    }
    return String.fromCharCode(65 + sum);
}
