import type { DRIVER_LICENSE_RULES } from '../enums/driver-license-rules.enum.ts';

/** Exact country or qualified issuing-jurisdiction codes with an implemented licence profile. */
export type DriverLicenseJurisdiction = keyof typeof DRIVER_LICENSE_RULES;
