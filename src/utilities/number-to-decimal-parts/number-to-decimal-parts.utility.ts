/**
 * Splits a finite number's shortest decimal spelling into a coefficient and exponent.
 *
 * Returns `[coefficient, exponent]` representing `coefficient * 10 ** exponent`
 * exactly as written by `Number.prototype.toString()`, including scientific
 * notation. Both zero signs become `[0n, 0]`. This internal utility expects a
 * finite number and does not perform runtime type validation or normalization.
 * It does not reconstruct the number's exact binary expansion or recover prior
 * rounding, including precision already lost outside the safe-integer range.
 *
 * @param value - Finite number whose decimal spelling will be decomposed.
 * @returns Signed BigInt coefficient and integer base-ten exponent.
 * @throws {SyntaxError} If a non-finite number reaches the BigInt conversion.
 *
 * @example
 * ```ts
 * numberToDecimalParts(0.125); // [125n, -3]
 * numberToDecimalParts(-1.25e21); // [-125n, 19]
 * numberToDecimalParts(0); // [0n, 0]
 * numberToDecimalParts(Infinity); // throws SyntaxError: precondition violated
 * ```
 */
export function numberToDecimalParts(value: number): [coefficient: bigint, exponent: number] {
    const notation = value.toString();
    const exponentIndex = notation.indexOf('e');
    const coefficientText = exponentIndex === -1 ? notation : notation.slice(0, exponentIndex);
    const exponent = exponentIndex === -1 ? 0 : Number(notation.slice(exponentIndex + 1));
    const decimalIndex = coefficientText.indexOf('.');
    const decimalPlaces = decimalIndex === -1 ? 0 : coefficientText.length - decimalIndex - 1;

    return [BigInt(coefficientText.replace('.', '')), exponent - decimalPlaces];
}
