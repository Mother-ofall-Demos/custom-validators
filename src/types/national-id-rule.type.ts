/** An implemented national scheme profile and the published limits of its offline checks. */
export type NationalIdRule = {
    readonly identifier: string;
    readonly format: RegExp;
    readonly check?: (value: string) => boolean;
    readonly validation: 'format' | 'checksum' | 'semantic';
    readonly scope: string;
    readonly sources: readonly string[];
};
