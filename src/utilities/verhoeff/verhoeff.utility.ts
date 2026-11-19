const PRODUCTS = [
    '0123456789',
    '1234067895',
    '2340178956',
    '3401289567',
    '4012395678',
    '5987604321',
    '6598710432',
    '7659821043',
    '8765932104',
    '9876543210',
].join('');
const PERMUTATIONS = [
    '0123456789',
    '1576283094',
    '5803796142',
    '8916043527',
    '9453126870',
    '4286573901',
    '2793806415',
    '7046913258',
].join('');

/**
 * Computes the decimal Verhoeff checksum without normalizing input.
 * Uses the dihedral-group product and position permutation tables, right to left.
 * @param input - Nonempty ASCII digits including the final check digit.
 * @returns Zero for a matching checksum, another residue for a mismatch, or NaN
 * for empty or nondecimal input. Does not check issuance or national formats.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * verhoeffChecksum('2363'); // 0
 * verhoeffChecksum('2364'); // 1
 * verhoeffChecksum(''); // NaN
 * ```
 */
export function verhoeffChecksum(input: string): number {
    if (!input.length || /[^0-9]/.test(input)) return NaN;
    let residue = 0;
    for (let position = 0; position < input.length; position++) {
        const digit = Number(input.charAt(input.length - 1 - position));
        const permutedDigit = Number(PERMUTATIONS.charAt((position % 8) * 10 + digit));
        residue = Number(PRODUCTS.charAt(residue * 10 + permutedDigit));
    }
    return residue;
}
