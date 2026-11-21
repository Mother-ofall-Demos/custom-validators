import { DRIVER_LICENSE_RULES } from '../../enums/driver-license-rules.type.ts';
import type { DriverLicenseRule } from '../../enums/driver-license-rule.type.ts';
import type { DriverLicenseJurisdiction } from '../../enums/driver-license-rules.type.ts';

/**
 * Checks a driving-licence number against an explicitly selected jurisdiction profile.
 * Accepts exact uppercase country codes for national profiles, or qualified codes such
 * as US-CA, CA-ON and AU-NSW. US, CA and AU alone are unsupported: the issuing state,
 * province or territory is required. GB denotes DVLA numbers; GB-NIR denotes DVA numbers.
 * Values use uppercase ASCII letters, digits and only the profile's listed separators
 * or padding characters. No trimming, case folding or general separator removal occurs.
 * Unknown jurisdictions and non-string runtime arguments return false without throwing.
 * Profiles may cover a limited document generation or reference input format. Checks of
 * dates, allocation fields and security controls apply only where explicitly documented;
 * see docs/DRIVER-LICENSES.md. Issuance, expiry, identity, revocation and entitlement to
 * drive are not checked. Validation is synchronous, offline and independent of the clock.
 * @param value - Licence or driver number in a documented representation.
 * @param jurisdictionCode - Exact uppercase national or qualified issuing-jurisdiction code.
 * @returns True if a documented profile's implemented format and additional checks pass.
 * @example
 * ```ts
 * isValidDriverLicenseNumber('A1234567', 'US-CA'); // true (synthetic)
 * isValidDriverLicenseNumber('12345678', 'US-CA'); // false
 * isValidDriverLicenseNumber('MORGA657054SM9IJ', 'GB'); // true (DVLA specimen)
 * isValidDriverLicenseNumber('12345678', 'US'); // false (state required)
 * ```
 */
export function isValidDriverLicenseNumber(value: string, jurisdictionCode: string): boolean {
    if (
        typeof value !== 'string' ||
        typeof jurisdictionCode !== 'string' ||
        !isDriverLicenseJurisdiction(jurisdictionCode)
    ) {
        return false;
    }

    const rule: DriverLicenseRule = DRIVER_LICENSE_RULES[jurisdictionCode];
    return rule.pattern.exec(value)?.[0] === value && (rule.check?.(value) ?? true);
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
