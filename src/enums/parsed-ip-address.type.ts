/** Exact numeric value and address family of a parsed, unscoped IP address literal. */
export type ParsedIpAddress = {
    /** Address family; IPv4-mapped IPv6 addresses retain version 6. */
    readonly version: 4 | 6;
    /** Unsigned 32-bit IPv4 or 128-bit IPv6 value, preserved without Number rounding. */
    readonly value: bigint;
};
