/**
 * Computes decimal Luhn or generalized Luhn MOD N for an explicit alphabet.
 *
 * The rightmost character has weight one, then weights alternate two and one.
 * Products are reduced in the alphabet's base. MOD 36 uses 0–9 then A–Z.
 * Requires 2–36 distinct ASCII alphanumeric alphabet characters; no normalization.
 *
 * @param input - Nonempty identifier including its check character.
 * @param alphabet - Character values in increasing order, defaulting to decimal.
 * @returns Zero for a valid checksum, a nonzero residue for a mismatch, or NaN
 * for an empty input, invalid alphabet, or character outside that alphabet.
 * @example
 * ```ts
 * luhnChecksum('79927398713'); // 0
 * luhnChecksum('79927398714'); // 1
 * luhnChecksum(''); // NaN
 * ```
 */
export function luhnChecksum(input: string, alphabet: string = '0123456789'): number {
    const base = alphabet.length;
    if (
        input.length === 0 ||
        base < 2 ||
        base > 36 ||
        /[^0-9A-Z]/.test(alphabet) ||
        new Set(alphabet).size !== base
    ) {
        return NaN;
    }
    let sum = 0;
    for (let index = input.length - 1; index >= 0; index--) {
        const value = alphabet.indexOf(input.charAt(index));
        if (value < 0) {
            return NaN;
        }
        const product = value * (1 + ((input.length - 1 - index) % 2));
        sum = (sum + Math.floor(product / base) + (product % base)) % base;
    }
    return sum;
}

/**
 * Calculates the character to append to a Luhn payload, without normalization.
 * Uses the same alphabet requirements as luhnChecksum; does not check issuance.
 *
 * @param input - Nonempty payload without a check character.
 * @param alphabet - Ordered alphabet; decimal by default, base 36 for GSTIN.
 * @returns The check character, or an empty string for invalid input/parameters.
 * @example
 * ```ts
 * luhnCheckDigit('7992739871'); // '3'
 * luhnCheckDigit('bad'); // ''
 * ```
 */
export function luhnCheckDigit(input: string, alphabet: string = '0123456789'): string {
    if (input.length === 0) {
        return '';
    }
    const residue = luhnChecksum(input + alphabet.charAt(0), alphabet);
    if (Number.isNaN(residue)) {
        return '';
    }
    return alphabet.charAt((alphabet.length - residue) % alphabet.length);
}
