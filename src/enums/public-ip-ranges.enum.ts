import type { IpAddressRange } from '../types/ip-address-range.type.ts';

// Registry snapshot reviewed 2026-11-29. No runtime registry or routing lookup is performed.
// https://www.iana.org/assignments/iana-ipv4-special-registry/
// https://www.rfc-editor.org/rfc/rfc1112.html#section-4
// Parent blocks intentionally cover their special-purpose children, including global anycasts.
/** IPv4 special-purpose, multicast and reserved blocks excluded by the public-IP policy. */
export const NON_PUBLIC_IPV4_RANGES = [
    { cidr: '0.0.0.0/8', network: 0x00000000n, hostBits: 24n },
    { cidr: '10.0.0.0/8', network: 0x0a000000n, hostBits: 24n },
    { cidr: '100.64.0.0/10', network: 0x64400000n, hostBits: 22n },
    { cidr: '127.0.0.0/8', network: 0x7f000000n, hostBits: 24n },
    { cidr: '169.254.0.0/16', network: 0xa9fe0000n, hostBits: 16n },
    { cidr: '172.16.0.0/12', network: 0xac100000n, hostBits: 20n },
    { cidr: '192.0.0.0/24', network: 0xc0000000n, hostBits: 8n },
    { cidr: '192.0.2.0/24', network: 0xc0000200n, hostBits: 8n },
    { cidr: '192.31.196.0/24', network: 0xc01fc400n, hostBits: 8n },
    { cidr: '192.52.193.0/24', network: 0xc034c100n, hostBits: 8n },
    { cidr: '192.88.99.0/24', network: 0xc0586300n, hostBits: 8n },
    { cidr: '192.168.0.0/16', network: 0xc0a80000n, hostBits: 16n },
    { cidr: '192.175.48.0/24', network: 0xc0af3000n, hostBits: 8n },
    { cidr: '198.18.0.0/15', network: 0xc6120000n, hostBits: 17n },
    { cidr: '198.51.100.0/24', network: 0xc6336400n, hostBits: 8n },
    { cidr: '203.0.113.0/24', network: 0xcb007100n, hostBits: 8n },
    { cidr: '224.0.0.0/4', network: 0xe0000000n, hostBits: 28n },
    { cidr: '240.0.0.0/4', network: 0xf0000000n, hostBits: 28n },
] as const satisfies readonly IpAddressRange[];

// https://www.iana.org/assignments/ipv6-unicast-address-assignments/
// Only ALLOCATED regional-registry entries are included. Unlisted space is reserved by IANA.
/** IPv6 allocations to regional registries; special-purpose subranges are filtered separately. */
export const PUBLIC_IPV6_ALLOCATIONS = [
    { cidr: '2001:200::/23', network: 0x20010200n << 96n, hostBits: 105n },
    { cidr: '2001:400::/23', network: 0x20010400n << 96n, hostBits: 105n },
    { cidr: '2001:600::/23', network: 0x20010600n << 96n, hostBits: 105n },
    { cidr: '2001:800::/22', network: 0x20010800n << 96n, hostBits: 106n },
    { cidr: '2001:c00::/23', network: 0x20010c00n << 96n, hostBits: 105n },
    { cidr: '2001:e00::/23', network: 0x20010e00n << 96n, hostBits: 105n },
    { cidr: '2001:1200::/23', network: 0x20011200n << 96n, hostBits: 105n },
    { cidr: '2001:1400::/22', network: 0x20011400n << 96n, hostBits: 106n },
    { cidr: '2001:1800::/23', network: 0x20011800n << 96n, hostBits: 105n },
    { cidr: '2001:1a00::/23', network: 0x20011a00n << 96n, hostBits: 105n },
    { cidr: '2001:1c00::/22', network: 0x20011c00n << 96n, hostBits: 106n },
    { cidr: '2001:2000::/19', network: 0x20012000n << 96n, hostBits: 109n },
    { cidr: '2001:4000::/23', network: 0x20014000n << 96n, hostBits: 105n },
    { cidr: '2001:4200::/23', network: 0x20014200n << 96n, hostBits: 105n },
    { cidr: '2001:4400::/23', network: 0x20014400n << 96n, hostBits: 105n },
    { cidr: '2001:4600::/23', network: 0x20014600n << 96n, hostBits: 105n },
    { cidr: '2001:4800::/23', network: 0x20014800n << 96n, hostBits: 105n },
    { cidr: '2001:4a00::/23', network: 0x20014a00n << 96n, hostBits: 105n },
    { cidr: '2001:4c00::/23', network: 0x20014c00n << 96n, hostBits: 105n },
    { cidr: '2001:5000::/20', network: 0x20015000n << 96n, hostBits: 108n },
    { cidr: '2001:8000::/19', network: 0x20018000n << 96n, hostBits: 109n },
    { cidr: '2001:a000::/20', network: 0x2001a000n << 96n, hostBits: 108n },
    { cidr: '2001:b000::/20', network: 0x2001b000n << 96n, hostBits: 108n },
    { cidr: '2003::/18', network: 0x2003n << 112n, hostBits: 110n },
    { cidr: '2400::/12', network: 0x2400n << 112n, hostBits: 116n },
    { cidr: '2410::/12', network: 0x2410n << 112n, hostBits: 116n },
    { cidr: '2600::/12', network: 0x2600n << 112n, hostBits: 116n },
    { cidr: '2610::/23', network: 0x2610n << 112n, hostBits: 105n },
    { cidr: '2620::/23', network: 0x2620n << 112n, hostBits: 105n },
    { cidr: '2630::/12', network: 0x2630n << 112n, hostBits: 116n },
    { cidr: '2800::/12', network: 0x2800n << 112n, hostBits: 116n },
    { cidr: '2a00::/12', network: 0x2a00n << 112n, hostBits: 116n },
    { cidr: '2a10::/12', network: 0x2a10n << 112n, hostBits: 116n },
    { cidr: '2c00::/12', network: 0x2c00n << 112n, hostBits: 116n },
] as const satisfies readonly IpAddressRange[];

// https://www.iana.org/assignments/iana-ipv6-special-registry/
// Other special-purpose IPv6 entries are already outside PUBLIC_IPV6_ALLOCATIONS.
/** Special-purpose IPv6 blocks inside the regional-registry allocations above. */
export const NON_PUBLIC_IPV6_RANGES = [
    { cidr: '2001:db8::/32', network: 0x20010db8n << 96n, hostBits: 96n },
    { cidr: '2620:4f:8000::/48', network: 0x2620004f8000n << 80n, hostBits: 80n },
] as const satisfies readonly IpAddressRange[];
