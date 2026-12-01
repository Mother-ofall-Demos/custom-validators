import { isIP } from 'node:net';
import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import type { ParsedIpAddress } from '../../types/parsed-ip-address.type.ts';
import { ipAddressToInteger } from './ip-address-to-integer.utility.ts';

type RuntimeIpCase = { name: string; value: unknown };

describe('ipAddressToInteger', () => {
    it.each([
        { ip: '0.0.0.0', version: 4, value: 0n },
        { ip: '0.0.0.1', version: 4, value: 1n },
        { ip: '1.2.3.4', version: 4, value: 0x01020304n },
        { ip: '192.168.1.1', version: 4, value: 3232235777n },
        { ip: '255.255.255.255', version: 4, value: 0xffffffffn },
        { ip: '::', version: 6, value: 0n },
        { ip: '::1', version: 6, value: 1n },
        { ip: '0:0:0:0:0:0:0:1', version: 6, value: 1n },
        { ip: '2001:db8::', version: 6, value: 0x20010db8000000000000000000000000n },
        { ip: '2001:0DB8:0:0:0:0:0:0001', version: 6, value: 0x20010db8000000000000000000000001n },
        { ip: 'fc00::', version: 6, value: 0xfc000000000000000000000000000000n },
        { ip: 'fd00::192.0.2.1', version: 6, value: 0xfd0000000000000000000000c0000201n },
        { ip: '::ffff:192.168.1.1', version: 6, value: 281473913979137n },
        { ip: '::FFFF:c0a8:101', version: 6, value: 281473913979137n },
        { ip: '::192.0.2.1', version: 6, value: 0xc0000201n },
        { ip: '1:2:3:4:5:6:192.0.2.1', version: 6, value: 0x000100020003000400050006c0000201n },
        { ip: '::0.0.0.0', version: 6, value: 0n },
        { ip: '::255.255.255.255', version: 6, value: 0xffffffffn },
        { ip: 'ffff:ffff:ffff:ffff:ffff:ffff:ffff:fffe', version: 6, value: (1n << 128n) - 2n },
        { ip: 'FFFF:FFFF:FFFF:FFFF:FFFF:FFFF:FFFF:FFFF', version: 6, value: (1n << 128n) - 1n },
    ])('parses $ip exactly as version $version', ({ ip, version, value }) => {
        expect(isIP(ip)).toBe(version);
        expect(ipAddressToInteger(ip)).toEqual({ version, value });
    });

    it.each([0, 1, 2, 3, 4, 5, 6, 7])(
        'preserves values for every compressed zero run starting at group %i',
        (start) => {
            for (let count = 1; count <= 8 - start; count++) {
                const groups = [0x1234, 0x5678, 0x9abc, 0xdef0, 0x1234, 0x5678, 0x9abc, 0xdef0];
                groups.fill(0, start, start + count);
                // Positional arithmetic provides an oracle independent of text expansion.
                const value = groups.reduce(
                    (total, group, index) => total + BigInt(group) * 65536n ** BigInt(7 - index),
                    0n
                );
                const spelling = groups.map((group) => group.toString(16));
                const full = spelling.map((group) => group.padStart(4, '0')).join(':');
                const compressed =
                    spelling.slice(0, start).join(':') +
                    '::' +
                    spelling.slice(start + count).join(':');

                for (const ip of [full, compressed]) {
                    expect(isIP(ip), ip).toBe(6);
                    expect(ipAddressToInteger(ip), ip).toEqual({ version: 6, value });
                }
            }
        }
    );

    it.each([
        '',
        '1.2.3',
        '1.2.3.4.5',
        '1..3.4',
        '256.0.0.1',
        '192.168.01.1',
        '0xC0.168.1.1',
        '+192.168.1.1',
        '192.168.1e-1.1',
        ' 192.168.1.1',
        '192.168.1.1\n',
        '１９２.168.1.1',
        '2001::db8::1',
        '1:2:3:4:5:6:7',
        '1:2:3:4:5:6:7:8:9',
        '::1:2:3:4:5:6:7:8',
        'fd00::g',
        'fd00::10000',
        'fd00::192.168.01.1',
        '::ffff:256.1.1.1',
        'fd00::1\n',
        'fd00::１',
        'fd00::1%eth0',
        'fe80::1%3',
        '192.168.1.1%eth0',
        '192.168.1.1/24',
        'fd00::1/64',
        '[fd00::1]',
        '[fd00::1]:80',
        '192.168.1.1:80',
        'http://192.168.1.1',
    ])('returns undefined for invalid syntax or unsupported wrappers in %j', (ip) => {
        expect(ipAddressToInteger(ip)).toBeUndefined();
    });

    it.each<RuntimeIpCase>([
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'a number', value: 123 },
        { name: 'a bigint', value: 123n },
        { name: 'a boolean', value: true },
        { name: 'a Symbol', value: Symbol('ip') },
        { name: 'a plain object', value: {} },
        { name: 'an array', value: [] },
        { name: 'a boxed string', value: new String('10.0.0.1') },
    ])('returns undefined for the non-string runtime input $name', ({ value }) => {
        expect(Reflect.apply(ipAddressToInteger, undefined, [value])).toBeUndefined();
    });

    it('does not coerce non-string runtime input or access its properties', () => {
        const conversion = vi.fn(() => {
            throw new Error('Unexpected string conversion');
        });
        const ip = {
            [Symbol.toPrimitive]: conversion,
            get includes() {
                return conversion();
            },
        };
        expect(Reflect.apply(ipAddressToInteger, undefined, [ip])).toBeUndefined();
        expect(conversion).not.toHaveBeenCalled();
    });

    it('returns fresh result objects and leaves the input unchanged', () => {
        const ip = 'FD00:0000::0001';
        const result = ipAddressToInteger(ip);
        expect(result).toEqual({ version: 6, value: 0xfd000000000000000000000000000001n });
        expect(ipAddressToInteger(ip)).toEqual(result);
        expect(ipAddressToInteger(ip)).not.toBe(result);
        expect(ip).toBe('FD00:0000::0001');
        expectTypeOf(ipAddressToInteger).toEqualTypeOf<
            (ip: string) => ParsedIpAddress | undefined
        >();
    });
});
