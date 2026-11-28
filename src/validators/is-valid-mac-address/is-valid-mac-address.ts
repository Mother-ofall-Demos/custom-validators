const MAC_ADDRESS_PATTERNS = [
    /^[0-9a-f]{2}(?::[0-9a-f]{2}){5}$/i,
    /^[0-9a-f]{2}(?:-[0-9a-f]{2}){5}$/i,
    /^[0-9a-f]{4}(?:\.[0-9a-f]{4}){2}$/i,
    /^[0-9a-f]{12}$/i,
];

/**
 * Checks a 48-bit MAC address in one of four hexadecimal notations.
 *
 * Accepts six two-digit octets separated by colons or hyphens, three
 * four-digit groups separated by dots, or 12 consecutive digits. Uses ASCII
 * hexadecimal digits in either case and preserves leading zeros.
 * Rejects mixed separators, whitespace, and 64-bit addresses. No trimming
 * or Unicode normalization is performed.
 *
 * This checks syntax only. All bit patterns are accepted in a supported
 * notation, including locally administered, multicast, broadcast, and all-zero
 * values. Device or vendor assignment is outside the scope of the check.
 *
 * @param address - MAC address string in one of the supported notations.
 * @returns True when the complete string matches a supported notation. Invalid
 * strings and non-string runtime inputs return false without coercion.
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
    return (
        typeof address === 'string' && MAC_ADDRESS_PATTERNS.some((pattern) => pattern.test(address))
    );
}
