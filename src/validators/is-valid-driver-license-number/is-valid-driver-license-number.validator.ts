import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
import { DRIVER_LICENSE_RULES } from '../../enums/driver-license-rules.enum.ts';
import type { DriverLicenseRule } from '../../types/driver-license-rule.type.ts';
import type { DriverLicenseJurisdiction } from '../../enums/driver-license-rules.enum.ts';

/**
 * Checks a driving-licence number against an explicitly selected jurisdiction profile.
 *
 * Trims the number and jurisdiction code, then selects an exact uppercase implemented national
 * or qualified jurisdiction. US, CA and AU require state/province/territory codes such as US-CA,
 * CA-ON and AU-NSW. GB selects DVLA; GB-NIR selects DVA. Numbers retain their profile's
 * character set, positional separators and padding; no case folding or general separator removal
 * occurs. Unknown jurisdictions fail. Profiles can be format-only or cover limited generations;
 * encoded fields and controls are checked only as documented in docs/DRIVER-LICENSES.md. Does
 * not establish issuance, identity, expiry, revocation or entitlement to drive.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param value - Licence or driver number in a documented representation.
 * @param jurisdictionCode - Exact uppercase national or qualified issuing-jurisdiction code.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidDriverLicenseNumber('A1234567', 'US-CA'); // true (synthetic)
 * isValidDriverLicenseNumber('12345678', 'US-CA'); // false
 * isValidDriverLicenseNumber('MORGA657054SM9IJ', 'GB'); // true (DVLA specimen)
 * isValidDriverLicenseNumber('12345678', 'US'); // false (state required)
 * ```
 */
export function isValidDriverLicenseNumber(value: string, jurisdictionCode: string): boolean {
    const normalizedValue = normalizeString(value);
    if (normalizedValue === null) {
        return false;
    }

    const normalizedJurisdictionCode = normalizeString(jurisdictionCode);
    if (normalizedJurisdictionCode === null) {
        return false;
    }

    if (!isDriverLicenseJurisdiction(normalizedJurisdictionCode)) {
        return false;
    }

    const rule: DriverLicenseRule = DRIVER_LICENSE_RULES[normalizedJurisdictionCode];
    return (
        rule.pattern.exec(normalizedValue)?.[0] === normalizedValue &&
        (rule.check?.(normalizedValue) ?? true)
    );
}

/**
 * Narrows a jurisdiction code through own membership in the static licence registry.
 * Performs no normalization and rejects inherited properties such as constructor.
 * @param code - Exact jurisdiction code to look up.
 * @returns Whether the registry has its own profile for this code.
 * @example
 * ```ts
 * isDriverLicenseJurisdiction('US-CA'); // true
 * isDriverLicenseJurisdiction('US'); // false
 * ```
 */
function isDriverLicenseJurisdiction(code: string): code is DriverLicenseJurisdiction {
    return Object.hasOwn(DRIVER_LICENSE_RULES, code);
}
