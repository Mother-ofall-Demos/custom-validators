const IDENTIFIER_REGEX = /^[0-9A-Za-z-]+$/;
const NUMERIC_IDENTIFIER_REGEX = /^[0-9]+$/;

/**
 * Checks a dot-separated SemVer prerelease or build identifier list.
 *
 * Each identifier must contain ASCII letters, digits or hyphens and be nonempty.
 * With allowNumericLeadingZeros false, entirely numeric identifiers must be a
 * single zero or start with 1–9. Build metadata uses true to permit leading zeros.
 * Case and spelling are preserved; no trimming, normalization or numeric conversion
 * occurs. Identifier lengths are not capped. This does not check a complete version.
 *
 * @param identifiers - Nonempty dot-separated identifier list, without its - or + separator.
 * @param allowNumericLeadingZeros - Whether numeric identifiers may start with multiple zeros.
 * @returns True for a valid list under the selected rule; otherwise, false,
 * including for unsupported runtime argument types without coercion.
 *
 * @example
 * ```ts
 * semverIdentifiersChecks('alpha.1', false); // true
 * semverIdentifiersChecks('01a.-', false); // true
 * semverIdentifiersChecks('01', false); // false
 * semverIdentifiersChecks('001.sha', true); // true
 * semverIdentifiersChecks('alpha..1', false); // false
 * ```
 */
export function semverIdentifiersChecks(
    identifiers: string,
    allowNumericLeadingZeros: boolean
): boolean {
    if (typeof identifiers !== 'string' || typeof allowNumericLeadingZeros !== 'boolean') {
        return false;
    }

    return identifiers
        .split('.')
        .every(
            (identifier) =>
                IDENTIFIER_REGEX.test(identifier) &&
                (allowNumericLeadingZeros ||
                    !NUMERIC_IDENTIFIER_REGEX.test(identifier) ||
                    identifier.length === 1 ||
                    !identifier.startsWith('0'))
        );
}
