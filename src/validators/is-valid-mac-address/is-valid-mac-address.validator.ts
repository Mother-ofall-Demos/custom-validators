import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';

const MAC_ADDRESS_PATTERNS = [
    /^[0-9a-f]{2}(?::[0-9a-f]{2}){5}$/i,
    /^[0-9a-f]{2}(?:-[0-9a-f]{2}){5}$/i,
    /^[0-9a-f]{4}(?:\.[0-9a-f]{4}){2}$/i,
    /^[0-9a-f]{12}$/i,
];

/**
 * Checks a 48-bit MAC address in one of four hexadecimal notations.
 *
 * Accepts six hexadecimal octets with consistent colon or hyphen separators, three four-digit
 * groups separated by dots, or twelve unseparated hexadecimal digits after trimming. Either
 * letter case is supported. Mixed separators, interior whitespace and 64-bit addresses fail.
 * Checks syntax without assignment, interface existence or reachability.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param address - MAC address string in one of the supported notations.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidMacAddress('02:1A:2B:3C:4D:5E'); // true
 * isValidMacAddress('02-1a-2b-3c-4d-5e'); // true
 * isValidMacAddress('021a.2b3c.4d5e'); // true
 * isValidMacAddress('021a2b3c4d5e'); // true
 * isValidMacAddress('02:1a-2b:3c:4d:5e'); // false
 * ```
 */
export function isValidMacAddress(address: string): boolean {
    const normalizedAddress = normalizeString(address);
    if (normalizedAddress === null) {
        return false;
    }

    return MAC_ADDRESS_PATTERNS.some((pattern) => pattern.test(normalizedAddress));
}
