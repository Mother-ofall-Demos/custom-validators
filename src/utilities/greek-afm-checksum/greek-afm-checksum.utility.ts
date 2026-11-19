import { weightedModulus } from '../weighted-modulus/weighted-modulus.utility.ts';

/**
 * Checks the AFM control digit after the caller verifies nine ASCII digits.
 * Uses descending powers of two over the eight-digit payload, MOD 11 then MOD 10.
 * Format, reserved zero, registration and identifier category are caller concerns.
 * @param value - Nine format-checked ASCII digits, including the control.
 * @returns Whether the weighted control matches the ninth digit.
 * @throws {TypeError} If a runtime argument cannot supply the required string operations.
 * @example
 * ```ts
 * greekAfmChecksum('094259216'); // true
 * greekAfmChecksum('094259217'); // false
 * ```
 */
export function greekAfmChecksum(value: string): boolean {
    return (
        weightedModulus(value.slice(0, 8), [256, 128, 64, 32, 16, 8, 4, 2], 11) % 10 ===
        Number(value.charAt(8))
    );
}
