import { describe, expect, it } from 'vitest';
import { urlHostnameChecks } from './url-hostname-checks.utility.ts';

describe('urlHostnameChecks', () => {
    it.each([
        'example.com',
        'EXAMPLE.COM',
        'a-b.example.test',
        'a--b.example',
        'localhost',
        'a',
        '1',
        'example.com.',
        'localhost.',
        '192.0.2.1',
        'xn--bcher-kva.de',
    ])('accepts parsed hostname label structure %s', (hostname) => {
        expect(urlHostnameChecks(hostname)).toBe(true);
    });

    it.each([
        '',
        '.',
        '..',
        '.example.com',
        'example..com',
        'example.com..',
        '-example.com',
        'example-.com',
        'exa_mple.com',
        '*.example.com',
        'example.com:443',
        '[::1]',
        'bücher.de',
        'example.com\n',
        'example.com\r\n',
        ' example.com',
    ])('rejects invalid hostname label structure %j', (hostname) => {
        expect(urlHostnameChecks(hostname)).toBe(false);
    });

    it.each([1, 2, 62, 63, 64])('checks a %i-character label boundary', (length) => {
        const label = 'a'.repeat(length);
        expect(urlHostnameChecks(label)).toBe(length <= 63);
        expect(urlHostnameChecks(label + '.test')).toBe(length <= 63);
        expect(urlHostnameChecks('example.' + label)).toBe(length <= 63);
    });

    it.each([252, 253, 254])(
        'checks a %i-character hostname with or without a root dot',
        (length) => {
            const hostname = [
                'a'.repeat(63),
                'b'.repeat(63),
                'c'.repeat(63),
                'd'.repeat(length - 192),
            ].join('.');
            expect(hostname).toHaveLength(length);
            expect(urlHostnameChecks(hostname)).toBe(length <= 253);
            expect(urlHostnameChecks(hostname + '.')).toBe(length <= 253);
        }
    );

    it('leaves IP-address and IDNA validation to the URL parser', () => {
        expect(urlHostnameChecks('999.999.999.999')).toBe(true);
        expect(urlHostnameChecks('xn--a.example')).toBe(true);
    });

    it('documents propagated errors for unsupported runtime types', () => {
        expect(() => Reflect.apply(urlHostnameChecks, undefined, [null])).toThrow(TypeError);
    });
});
