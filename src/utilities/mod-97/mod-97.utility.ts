/**
 * mod-97
 *
 * Calculates the modulo 97 of the given input string.
 * The input is expected to be a numeric string, potentially very large.
 * This is commonly used for validating IBAN checksums.
 *
 * The function processes the input string in chunks to avoid integer
 * overflow and calculates the modulo 97 efficiently. The first two digits
 * initialize the remainder. Leaves the input unchanged while returning the
 * modulo 97 result.
 *
 * The function splits the input string into chunks of up to 7 digits after
 * the initial checksum and processes each chunk to calculate the modulo 97.
 *
 * @param input The numeric string to calculate the modulo 97 for.
 * @returns The result of the modulo 97 operation.
 *
 * @example
 * ```ts
 * mod97('123456789'); // returns 39
 * mod97('987654321'); // returns 30
 * ```
 */
export function mod97(input: string): number {
    let checksum = parseInt(input.slice(0, 2), 10) % 97;

    for (let offset = 2; offset < input.length; offset += 7) {
        const fragment = checksum.toString() + input.substring(offset, offset + 7);
        checksum = parseInt(fragment, 10) % 97;
    }

    return checksum;
}
