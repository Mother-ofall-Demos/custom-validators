/** Internal numeric CIDR profile; network alignment and address-family width are preconditions. */
export type IpAddressRange = {
    /** Canonical CIDR spelling for review and documentation; not parsed during matching. */
    readonly cidr: string;
    /** Unsigned network address, with all host bits zero. */
    readonly network: bigint;
    /** Number of low-order host bits ignored when comparing the network prefix. */
    readonly hostBits: bigint;
};
