/** A sourced driving-licence number profile; a match never establishes entitlement to drive. */
export type DriverLicenseRule = Readonly<{
    name: string;
    pattern: RegExp;
    check?: (value: string) => boolean;
    scope: string;
    sources: readonly string[];
}>;
