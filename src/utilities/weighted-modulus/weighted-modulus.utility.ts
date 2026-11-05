/** Options for character values and decimal digit reduction of weighted products. */
export type WeightedModulusOptions = {
    readonly alphabet?: string;
    readonly digitSum?: boolean;
};

/**
 * Computes a weighted character sum modulo a small positive integer.
 *
 * Requires one integer weight per character, an integer modulus from 2 to 97,
 * and an alphabet of distinct characters (default: ASCII decimal digits).
 * With digitSum, products must be nonnegative and their decimal digits are summed.
 * Negative weights otherwise work. Products must be safe integers; each addition
 * is reduced immediately, preserving precision for arbitrarily long identifiers.
 * No normalization or mutation is performed.
 *
 * @param input - Nonempty characters from the supplied alphabet.
 * @param weights - Positional integer weights, in input order.
 * @param modulus - Integer divisor from 2 to 97.
 * @param options - Character alphabet and optional decimal digit reduction.
 * @returns The nonnegative remainder, or NaN for invalid input or parameters.
 * @example
 * ```ts
 * weightedModulus('123', [3, 2, 1], 11); // 10
 * weightedModulus('A1', [2, 1], 31, { alphabet: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ' }); // 21
 * weightedModulus('', [], 11); // NaN
 * ```
 */
export function weightedModulus(
    input: string,
    weights: readonly number[],
    modulus: number,
    options: WeightedModulusOptions = {}
): number {
    const alphabet = options.alphabet ?? '0123456789';
    if (
        input.length === 0 ||
        input.length !== weights.length ||
        !Number.isInteger(modulus) ||
        modulus < 2 ||
        modulus > 97 ||
        new Set(alphabet).size !== alphabet.length
    ) {
        return NaN;
    }
    let remainder = 0;
    for (let index = 0; index < input.length; index++) {
        const value = alphabet.indexOf(input.charAt(index));
        const weight = weights[index];
        if (value < 0 || weight === undefined || !Number.isSafeInteger(weight)) {
            return NaN;
        }
        let product = value * weight;
        if (!Number.isSafeInteger(product) || (options.digitSum && product < 0)) {
            return NaN;
        }
        if (options.digitSum) {
            let reduced = 0;
            while (product > 0) {
                reduced += product % 10;
                product = Math.floor(product / 10);
            }
            product = reduced;
        }
        remainder = (remainder + (product % modulus)) % modulus;
    }
    return (remainder + modulus) % modulus;
}
