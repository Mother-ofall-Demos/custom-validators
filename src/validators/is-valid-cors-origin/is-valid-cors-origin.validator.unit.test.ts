import { describe, expect, expectTypeOf, it } from 'vitest';
import { isValidCorsOrigin as publicIsValidCorsOrigin } from '../../../index.ts';
import { isValidCorsOrigin } from './is-valid-cors-origin.validator.ts';

describe('isValidCorsOrigin', () => {
    it.each([
        'https://example.com',
        'HTTP://EXAMPLE.COM',
        'http://localhost',
        'http://localhost:3000',
        'https://example.test.',
        'https://bücher.de',
        'https://xn--bcher-kva.de',
        'http://192.0.2.1',
        'http://127.1',
        'http://[::1]',
        'https://[2001:db8::1]:8443',
        'https://example.com:0',
        'https://example.com:443',
        'http://example.com:00080',
        'https://example.com:65535',
    ])('accepts the HTTP(S) origin %s', (origin) => {
        expect(isValidCorsOrigin(origin)).toBe(true);
    });

    it.each([
        '',
        'null',
        '*',
        'https://*.example.com',
        'https://a.test, https://b.test',
        'https://a.test https://b.test',
        'example.com',
        '//example.com',
        'https:example.com',
        'https://',
        'https://:443',
        'https:///example.com',
        'ftp://example.com',
        'wss://example.com',
        'https://example.com/',
        'https://example.com/path',
        'https://example.com/a/..',
        'https://example.com\\path',
        'https://example.com?',
        'https://example.com?q=1',
        'https://example.com#',
        'https://example.com#section',
        'https://user:password@example.com',
        'https://@example.com',
        'https://example.com:',
        'https://[::1]:',
        'https://example.com:65536',
        'https://example.com:-1',
        'https://example.com:1.5',
        'https://example.com:４４３',
        'https://example.com:%38%30',
        'https://exa_mple.com',
        'https://exa%2fmple.com',
        'https://256.0.0.1',
        'http://::1',
        'http://[::1',
        'http://[fe80::1%25eth0]',
        'https://exam\tple.com',
    ])('rejects the malformed or unsupported origin %j', (origin) => {
        expect(isValidCorsOrigin(origin)).toBe(false);
    });

    it.each([
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'symbol', value: Symbol('origin') },
        { name: 'URL object', value: new URL('https://example.com') },
        { name: 'boxed string', value: new String('https://example.com') },
    ])('returns false without coercing a non-string runtime $name', ({ value }) => {
        expect(Reflect.apply(isValidCorsOrigin, undefined, [value])).toBe(false);
    });

    it('exports a plain boolean validator from the package entry point', () => {
        expect(publicIsValidCorsOrigin).toBe(isValidCorsOrigin);
        expectTypeOf(publicIsValidCorsOrigin).toEqualTypeOf<(origin: string) => boolean>();
    });
});

describe('isValidCorsOrigin input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from origin',
        (whitespace) => {
            const value = 'https://example.com';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidCorsOrigin(candidate)).toBe(true);
            }
        }
    );

    it.each([
        undefined,
        null,
        123,
        123n,
        true,
        Symbol('input'),
        [],
        ['https://example.com'],
        new String('https://example.com'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string origin (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidCorsOrigin, undefined, [value])).toBe(false);
    });
});
