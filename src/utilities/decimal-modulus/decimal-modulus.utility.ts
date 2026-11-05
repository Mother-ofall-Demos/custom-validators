/**
 * Computes a decimal string's remainder without whole-number conversion.
 * Supports MOD 89 and whole-number divisibility by 11, among other moduli.
 * ASCII digits only, without normalization; leading zeros are preserved.
 *
 * @param input - Nonempty decimal integer string, of any length.
 * @param modulus - Integer from 2 to 97; larger divisors are outside this contract.
 * @returns The remainder, or NaN for malformed input or an invalid modulus.
 * @example
 * ```ts
 * decimalModulus('123456', 89); // 13
 * decimalModulus('00022', 11); // 0
 * decimalModulus('', 11); // NaN
 * ```
 */
export function decimalModulus(input: string, modulus: number): number {
    if (!input.length || !Number.isInteger(modulus) || modulus < 2 || modulus > 97) {
        return NaN;
    }
    let remainder = 0;
    for (const character of input) {
        const digit = character.charCodeAt(0) - 48;
        if (digit < 0 || digit > 9) {
            return NaN;
        }
        remainder = (remainder * 10 + digit) % modulus;
    }
    return remainder;
}
