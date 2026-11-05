/**
 * Computes the ISO 7064 hybrid MOD 11,10 residue of ASCII decimal digits.
 * No normalization is performed. Leading zeros participate in the iteration.
 *
 * @param input - Nonempty identifier including its final check digit.
 * @returns One for a valid checksum, another residue for a mismatch, or NaN
 * for empty or nondecimal input. This does not verify an identifier's format.
 * @example
 * ```ts
 * iso7064Mod11_10('794623'); // 1
 * iso7064Mod11_10('794624'); // 2
 * iso7064Mod11_10(''); // NaN
 * ```
 */
export function iso7064Mod11_10(input: string): number {
    if (!input.length || /[^0-9]/.test(input)) {
        return NaN;
    }
    let residue = 5;
    for (const character of input) {
        residue = ((((residue || 10) * 2) % 11) + Number(character)) % 10;
    }
    return residue;
}
