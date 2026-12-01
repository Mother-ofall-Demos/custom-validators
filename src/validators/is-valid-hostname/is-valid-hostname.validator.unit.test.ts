import { describe, expect, expectTypeOf, it } from 'vitest';
import { isValidHostname as publicIsValidHostname } from '../../../index.ts';
import { isValidHostname } from './is-valid-hostname.validator.ts';

type RuntimeHostnameCase = { name: string; value: unknown };

describe('isValidHostname', () => {
    it.each([
        'a',
        'Z',
        '0',
        '9',
        'localhost',
        'Server-01',
        'sErVeR',
        '123',
        '00123',
        '000',
        'a--b',
        '0-9',
        'xn--bcher-kva',
        'xn--a',
    ])('accepts the single ASCII label %s', (hostname) => {
        expect(isValidHostname(hostname)).toBe(true);
    });

    it('accepts every ASCII letter and digit as a single-character label', () => {
        for (const character of 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789') {
            expect(isValidHostname(character), character).toBe(true);
        }
    });

    it.each([
        { length: 0, expected: false },
        { length: 1, expected: true },
        { length: 2, expected: true },
        { length: 62, expected: true },
        { length: 63, expected: true },
        { length: 64, expected: false },
        { length: 252, expected: false },
        { length: 253, expected: false },
        { length: 254, expected: false },
        { length: 255, expected: false },
        { length: 1000, expected: false },
    ])('returns $expected for a $length-character ASCII label', ({ length, expected }) => {
        expect(isValidHostname('a'.repeat(length))).toBe(expected);
    });

    it('allows internal hyphens at the maximum accepted label length', () => {
        const hostname = '0' + '-'.repeat(61) + 'Z';
        expect(hostname).toHaveLength(63);
        expect(isValidHostname(hostname)).toBe(true);
    });

    it.each([
        '-',
        '--',
        '-a',
        'a-',
        '-a-',
        '-'.repeat(63),
        '-' + 'a'.repeat(62),
        'a'.repeat(62) + '-',
    ])('rejects a leading or trailing hyphen in %j', (hostname) => {
        expect(isValidHostname(hostname)).toBe(false);
    });

    it.each([
        { name: 'two labels', value: 'example.com' },
        { name: 'subdomains', value: 'www.example.com' },
        { name: 'short labels', value: 'a.b' },
        { name: 'a leading dot', value: '.localhost' },
        { name: 'a trailing root dot', value: 'localhost.' },
        { name: 'an empty interior label', value: 'example..com' },
        { name: 'a root dot alone', value: '.' },
        { name: 'dotted IPv4', value: '192.0.2.1' },
        { name: 'an IPv6 literal', value: '2001:db8::1' },
        { name: 'a bracketed IPv6 literal', value: '[::1]' },
        { name: 'a URL', value: 'https://localhost' },
        { name: 'a port', value: 'localhost:3000' },
        { name: 'a path', value: 'localhost/path' },
        { name: 'a query', value: 'localhost?query' },
        { name: 'a fragment', value: 'localhost#fragment' },
        { name: 'an email address', value: 'user@localhost' },
        { name: 'a wildcard', value: '*.localhost' },
    ])('rejects $name without removing wrappers or separators', ({ value }) => {
        expect(isValidHostname(value)).toBe(false);
    });

    it.each([
        { name: 'an ASCII space', character: ' ' },
        { name: 'a tab', character: '\t' },
        { name: 'a newline', character: '\n' },
        { name: 'a carriage return', character: '\r' },
        { name: 'CRLF', character: '\r\n' },
        { name: 'a nonbreaking space', character: '\u00a0' },
        { name: 'a Unicode line separator', character: '\u2028' },
        { name: 'a Unicode paragraph separator', character: '\u2029' },
        { name: 'a zero-width space', character: '\u200b' },
        { name: 'a byte-order mark', character: '\ufeff' },
        { name: 'a null character', character: '\u0000' },
        { name: 'a control character', character: '\u001f' },
        { name: 'an underscore', character: '_' },
        { name: 'a wildcard', character: '*' },
        { name: 'a backslash', character: '\\' },
        { name: 'a percent escape', character: '%61' },
        { name: 'an accented letter', character: 'ü' },
        { name: 'a combining accent', character: '\u0308' },
        { name: 'a Greek lookalike', character: 'Α' },
        { name: 'a Cyrillic lookalike', character: 'а' },
        { name: 'a full-width letter', character: 'Ａ' },
        { name: 'an Arabic-Indic digit', character: '١' },
        { name: 'a full-width digit', character: '１' },
        { name: 'a Unicode hyphen', character: '\u2010' },
        { name: 'an en dash', character: '\u2013' },
        { name: 'a Unicode minus', character: '\u2212' },
        { name: 'a full-width hyphen', character: '\uff0d' },
        { name: 'an ideographic dot', character: '\u3002' },
        { name: 'a full-width dot', character: '\uff0e' },
        { name: 'a lone high surrogate', character: '\ud800' },
        { name: 'a lone low surrogate', character: '\udc00' },
        { name: 'an emoji', character: '💻' },
    ])('rejects $name at any position without normalization', ({ character }) => {
        for (const hostname of [
            character + 'server',
            'server' + character,
            'ser' + character + 'ver',
        ]) {
            expect(isValidHostname(hostname), JSON.stringify(hostname)).toBe(false);
        }
    });

    it.each<RuntimeHostnameCase>([
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'a number', value: 123 },
        { name: 'a bigint', value: 123n },
        { name: 'a boolean', value: true },
        { name: 'NaN', value: NaN },
        { name: 'Infinity', value: Infinity },
        { name: 'a Symbol', value: Symbol('hostname') },
        { name: 'a plain object', value: {} },
        {
            name: 'an object with a non-callable includes method',
            value: { length: 1, includes: 0 },
        },
        { name: 'an array containing a matching label but lacking split', value: ['localhost'] },
        {
            name: 'a string-like object lacking split',
            value: {
                length: 9,
                includes: (): boolean => false,
                toString: (): string => 'localhost',
            },
        },
    ])('throws TypeError for $name when a required string operation fails', ({ value }) => {
        expect(() => Reflect.apply(isValidHostname, undefined, [value])).toThrow(TypeError);
    });

    it.each<RuntimeHostnameCase>([
        { name: 'an empty array', value: [] },
        { name: 'an array converting to comma-separated labels', value: ['a', 'b'] },
        { name: 'an empty boxed string', value: new String('') },
        { name: 'a boxed string with dots', value: new String('example.com') },
        { name: 'an oversized boxed label', value: new String('a'.repeat(64)) },
    ])(
        'returns false for $name without rejecting every non-string input uniformly',
        ({ value }) => {
            expect(Reflect.apply(isValidHostname, undefined, [value])).toBe(false);
        }
    );

    it('accepts a frozen boxed string without mutating it', () => {
        const hostname = Object.freeze(new String('Server-01'));
        expect(Reflect.apply(isValidHostname, undefined, [hostname])).toBe(true);
        expect(hostname.valueOf()).toBe('Server-01');
    });

    it('rejects an empty label returned by a runtime input with a custom split method', () => {
        const hostname = {
            length: 1,
            includes: (): boolean => false,
            toString: (): string => 'a',
            split: (): string[] => [''],
        };
        expect(Reflect.apply(isValidHostname, undefined, [hostname])).toBe(false);
    });

    it.each(['length', 'includes', 'toString', 'split'] as const)(
        'propagates the original error from custom runtime %s access or execution',
        (operation) => {
            const inputError = new Error('Cannot read hostname');
            const hostname = {
                length: 1,
                includes: (): boolean => false,
                toString: (): string => 'a',
                split: (): string[] => ['a'],
            };
            Object.defineProperty(hostname, operation, {
                get: (): never => {
                    throw inputError;
                },
            });

            let receivedError: unknown;
            try {
                Reflect.apply(isValidHostname, undefined, [hostname]);
            } catch (error) {
                receivedError = error;
            }
            expect(receivedError).toBe(inputError);
        }
    );

    it('returns consistent results across repeated calls and preserves case and leading zeros', () => {
        const hostname = '00-Server';
        for (let call = 0; call < 3; call++) {
            expect(isValidHostname(hostname)).toBe(true);
            expect(isValidHostname('example.com')).toBe(false);
        }
        expect(hostname).toBe('00-Server');
    });

    it('exports a plain boolean validator from the package entry point', () => {
        expect(publicIsValidHostname).toBe(isValidHostname);
        expect(publicIsValidHostname('localhost')).toBe(true);
        expect(publicIsValidHostname('example.com')).toBe(false);
        expectTypeOf(publicIsValidHostname).toEqualTypeOf<(hostname: string) => boolean>();
    });
});
