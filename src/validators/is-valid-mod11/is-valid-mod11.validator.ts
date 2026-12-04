import { decimalModulus } from '../../utilities/decimal-modulus/decimal-modulus.utility.ts';

/**
 * Checks whole-number divisibility by 11 using the shared decimal modulus utility.
 *
 * Requires nonempty ASCII digits and accepts exactly remainder zero. A single
 * zero and all-zero strings pass. No identifier length or check-digit width is
 * imposed. Leading zeros are preserved, without whole-number conversion or
 * safe-integer limits.
 *
 * Uses decimalModulus with divisor 11. No positional weights, X check characters
 * or hybrid MOD 11,10 rules are applied. Callers must select a scheme-specific
 * validator when those rules are required. No trimming, separator removal, letter
 * conversion, Unicode normalization, runtime coercion or input mutation occurs.
 * Passing checks only mathematical divisibility, not structure, issuance or usability.
 *
 * @param input - Complete nonempty ASCII decimal integer string to check.
 * @returns True for a nonempty ASCII digit string with remainder zero modulo 11;
 * otherwise, false, including for unsupported characters and non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidMod11('11'); // true
 * isValidMod11('00022'); // true (leading zeros)
 * isValidMod11('121'); // true
 * isValidMod11('0'); // true
 * isValidMod11('12'); // false (remainder one)
 * isValidMod11('22X'); // false (X is not supported)
 * isValidMod11('22 '); // false (no trimming)
 * isValidMod11(''); // false
 * ```
 */
export function isValidMod11(input: string): boolean {
    return typeof input === 'string' && decimalModulus(input, 11) === 0;
}
