import { describe, expect, expectTypeOf, it } from 'vitest';
import { isValidUrl as publicIsValidUrl } from '../../../index.ts';
import { isValidUrl } from './is-valid-url.validator.ts';

describe('isValidUrl', () => {
    it.each([
        'http://example.com',
        'https://example.com',
        'HTTP://EXAMPLE.COM',
        'hTtPs://Example.Com/a',
        'https://example.com/',
        'https://example.com/a/b?x=1&y=two#section',
        'https://example.com/?q=hello%20world',
        'https://example.com/%00/%2f/%FF',
        'https://example.com/a/../b',
        'https://example.com/你好?q=κόσμος#😀',
        'https://bücher.de/',
        'https://例え.テスト/パス',
        'https://xn--bcher-kva.de/',
        'https://%65xample.com',
        'https://ｅxample.com',
        'https://example。com',
        'https://example.test',
        'https://example.invalid',
        'https://service.internal',
        'http://localhost',
        'http://localhost:3000',
        'http://intranet/',
        'http://a/',
        'https://example.com.',
        'http://localhost.',
        'http://192.0.2.1',
        'http://255.255.255.255:65535/',
        'http://0.0.0.0:0',
        'https://127.1/',
        'https://0x7f000001/',
        'https://001.002.003.004/',
        'https://2130706433/',
        'https://[::1]/',
        'http://[2001:db8::1]:8080/path',
        'https://[2001:DB8:0:0:0:0:0:1]/',
        'http://[::ffff:192.0.2.1]/',
        'https://[::]:65535/',
        'https://example.com:0',
        'https://example.com:443',
        'https://example.com:65535',
        'https://example.com:00080',
        'https://example.com:',
        'https://user:password@example.com/',
        'https://user:p%40ss@example.com/',
        'https://user@@example.com/',
        'https://@example.com/',
        'https://example.com/?',
        'https://example.com/#',
        'https://example.com/#first#second',
        "https://example.com/!$&'()*+,;=:@~_-",
    ])('accepts the documented HTTP(S) URL %s', (url) => {
        expect(isValidUrl(url)).toBe(true);
    });

    it.each([
        '',
        ' ',
        'example.com',
        'www.example.com',
        '/relative/path',
        '//example.com/path',
        '?query=1',
        '#fragment',
        'https:example.com',
        'https:/example.com',
        'https:///example.com',
        'https:////example.com',
        'http://',
        'https:///',
        'https://?query',
        'https://#fragment',
        'https://:443',
        'https://user@',
        'https://@',
        'ftp://example.com/file',
        'file:///tmp/file.txt',
        'mailto:user@example.com',
        'javascript:alert(1)',
        'data:text/plain,hello',
        'ws://localhost:3000',
        'wss://example.com',
        'custom://example.com',
        'https://-example.com',
        'https://example-.com',
        'https://example..com',
        'https://.example.com',
        'https://example.com..',
        'https://.',
        'https://exa_mple.com',
        'https://*.example.com',
        'https://xn--a.example',
        'https://256.0.0.1',
        'https://999.999.999.999',
        'https://1.2.3.256',
        'https://4294967296',
        'https://[2001:db8::1',
        'https://[2001::db8::1]',
        'https://[::ffff:192.0.02.1]',
        'https://[fe80::1%eth0]',
        'https://[fe80::1%25eth0]',
        'https://2001:db8::1/',
        'https://example.com:65536',
        'https://example.com:-1',
        'https://example.com:1.5',
        'https://example.com:1e2',
        'https://example.com:abc',
        'https://example.com:443:80',
        'https://example.com/%',
        'https://example.com/%2',
        'https://example.com/%2g',
        'https://example.com/?q=%GG',
        'https://example.com/#%0X',
        'https://user:%zz@example.com/',
        'https://example.com/a b',
        'https://example.com/?q=a b',
        'https://example.com/#a b',
        'https://exa\tmple.com',
        'https://example.com/\u0000',
        'https://example.com/\u007f',
        'https://example.com/\u0080',
        'https://example.com/\u009f',
        'https://example.com/\ud800',
        'https://example.com/\udfff',
        'https://example.com/a<b>',
        'https://example.com/a"b',
        'https://example.com/a{b}',
        'https://example.com/a|b',
        'https://example.com/a^b',
        'https://example.com/a`b',
        'https://example.com\\path',
        'http:\\example.com',
    ])('rejects the malformed or unsupported URL %j', (url) => {
        expect(isValidUrl(url)).toBe(false);
    });

    it('checks hostname lengths after IDNA conversion, excluding an optional root dot', () => {
        for (const length of [63, 64]) {
            expect(isValidUrl('https://' + 'a'.repeat(length) + '.test')).toBe(length === 63);
        }
        for (const length of [253, 254]) {
            const hostname = [
                'a'.repeat(63),
                'b'.repeat(63),
                'c'.repeat(63),
                'd'.repeat(length - 192),
            ].join('.');
            expect(hostname).toHaveLength(length);
            expect(isValidUrl('https://' + hostname)).toBe(length === 253);
            expect(isValidUrl('https://' + hostname + '.')).toBe(length === 253);
        }
        // IDNA expands this Unicode label beyond the 63-character ASCII label limit.
        expect(new URL('https://' + 'é'.repeat(58) + '.test').hostname.split('.')[0]).toHaveLength(
            64
        );
        expect(isValidUrl('https://' + 'é'.repeat(58) + '.test')).toBe(false);
    });

    it('does not impose an arbitrary URL or path length limit', () => {
        expect(isValidUrl('https://example.test/' + 'a'.repeat(10000))).toBe(true);
    });

    it.each([
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'number', value: 123 },
        { name: 'bigint', value: 123n },
        { name: 'boolean', value: true },
        { name: 'symbol', value: Symbol('url') },
        { name: 'array', value: ['https://example.com'] },
        { name: 'boxed string', value: new String('https://example.com') },
        { name: 'URL object', value: new URL('https://example.com') },
    ])('returns false for a non-string runtime $name', ({ value }) => {
        expect(Reflect.apply(isValidUrl, undefined, [value])).toBe(false);
    });

    it('does not coerce caller-owned objects or mutate the original string', () => {
        const value = {
            toString: (): never => {
                throw new Error('must not coerce');
            },
        };
        expect(Reflect.apply(isValidUrl, undefined, [value])).toBe(false);
        const url = 'HTTPS://BÜCHER.DE:443/a/../b?q=%ff';
        expect(isValidUrl(url)).toBe(true);
        expect(url).toBe('HTTPS://BÜCHER.DE:443/a/../b?q=%ff');
    });

    it('exports a plain Boolean validator from the package entry point', () => {
        expect(publicIsValidUrl).toBe(isValidUrl);
        expect(publicIsValidUrl('https://example.com')).toBe(true);
        expectTypeOf(isValidUrl).toEqualTypeOf<(url: string) => boolean>();
    });
});

describe('isValidUrl input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from url',
        (whitespace) => {
            const value = 'https://example.com/path?q=hello%20world#section';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidUrl(candidate)).toBe(true);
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
        ['https://example.com/path?q=hello%20world#section'],
        new String('https://example.com/path?q=hello%20world#section'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string url (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidUrl, undefined, [value])).toBe(false);
    });
});
