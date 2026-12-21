import { describe, expect, expectTypeOf, it } from 'vitest';
import {
    DOMAIN_NAMES_EXTENSIONS,
    type DomainNamesExtensions,
    isValidDomainName as publicIsValidDomainName,
} from '../../../index.ts';
import { DOMAIN_NAMES_EXTENSIONS as extensions } from '../../enums/domain-names-extensions.enum.ts';
import { isValidDomainName } from './is-valid-domain-name.validator.ts';

describe('isValidDomainName', () => {
    it.each([
        'example.com',
        'EXAMPLE.COM',
        'www.example.org',
        'a.com',
        '1.com',
        '123.456.com',
        'a-b.example.com',
        'a--b.example.com',
        'example.co.uk',
        'example.museum',
        'xn--bcher-kva.de',
        'example.xn--p1ai',
        'EXAMPLE.XN--P1AI',
        'xn--e1afmkfd.xn--p1ai',
        'example.xn--fiqs8s',
    ])('accepts the supported ASCII domain %s', (domain) => {
        expect(isValidDomainName(domain)).toBe(true);
    });

    it('accepts every bundled extension in either ASCII case', () => {
        for (const extension of DOMAIN_NAMES_EXTENSIONS) {
            for (const domain of ['example.' + extension, 'EXAMPLE.' + extension.toUpperCase()]) {
                expect(isValidDomainName(domain), domain).toBe(true);
            }
        }
    });

    it.each([1, 2, 62, 63, 64])(
        'checks the 63-character boundary for a %i-character label',
        (length) => {
            const label = 'a'.repeat(length);
            expect(isValidDomainName(label + '.com')).toBe(length <= 63);
            expect(isValidDomainName('example.' + label + '.com')).toBe(length <= 63);
        }
    );

    it.each([
        { name: 'accepts a name just below the length limit', length: 252, expected: true },
        { name: 'accepts a name exactly at the length limit', length: 253, expected: true },
        {
            name: 'rejects a name one character above the length limit',
            length: 254,
            expected: false,
        },
        {
            name: 'rejects a name two characters above the length limit',
            length: 255,
            expected: false,
        },
    ])('$name', ({ length, expected }) => {
        // Four separators and the other labels occupy 196 characters.
        const domain = [
            'a'.repeat(63),
            'b'.repeat(63),
            'c'.repeat(63),
            'd'.repeat(length - 196),
            'com',
        ].join('.');

        expect(domain).toHaveLength(length);
        expect(isValidDomainName(domain)).toBe(expected);
    });

    it('counts separators when many short labels reach the full DNS length limit', () => {
        const domain = Array<string>(125).fill('a').join('.') + '.com';
        expect(domain).toHaveLength(253);
        expect(isValidDomainName(domain)).toBe(true);
        expect(isValidDomainName('a.' + domain)).toBe(false);
    });

    it.each([
        '',
        'com',
        'localhost',
        '.example.com',
        'example.com.',
        'example..com',
        '-example.com',
        'example-.com',
        'example.-sub.com',
        'example.sub-.com',
        '_service.example.com',
        'exa_mple.com',
        '*.example.com',
        'example.c',
        'example.123',
        'example.notarealtld',
        'example.test',
        'example.invalid',
        'example.local',
        'service.onion',
        'example.xn--unknown',
        'example.xn--',
        'example.xn--p1ai-',
        'bücher.de',
        'example.рф',
        'ｅxample.com',
        'example。com',
        'example．com',
        'exam ple.com',
        'example.com\u0000',
        'https://example.com',
        'example.com/path',
        'example.com:443',
        'example.com?query',
        'example.com#fragment',
        'user@example.com',
        '192.0.2.1',
        '[2001:db8::1]',
    ])('rejects the malformed, unsupported, or unlisted domain %j', (domain) => {
        expect(isValidDomainName(domain)).toBe(false);
    });

    it('checks ASCII xn-- labels structurally without validating their IDNA encoding', () => {
        expect(isValidDomainName('xn--a.com')).toBe(true);
    });

    it('leaves the original case and spelling unchanged', () => {
        const domain = 'WWW.Example.XN--P1AI';
        expect(isValidDomainName(domain)).toBe(true);
        expect(domain).toBe('WWW.Example.XN--P1AI');
    });

    it.each([
        { name: 'a number', value: 1234 },
        { name: 'a bigint', value: 1234n },
        { name: 'a boolean', value: true },
        { name: 'a plain object', value: {} },
        { name: 'an empty array', value: [] },
    ])('returns false when $name fails the format check after runtime coercion', ({ value }) => {
        expect(Reflect.apply(isValidDomainName, undefined, [value])).toBe(false);
    });

    it('rejects a string-like runtime input whose split method returns no extension', () => {
        const value = {
            toString: (): string => 'example.com',
            split: (): string[] => [],
        };
        expect(Reflect.apply(isValidDomainName, undefined, [value])).toBe(false);
    });

    it('exposes the validator and its extension data through the package entry point', () => {
        expect(publicIsValidDomainName).toBe(isValidDomainName);
        expect(DOMAIN_NAMES_EXTENSIONS).toBe(extensions);
        expect(publicIsValidDomainName('example.com')).toBe(true);
        expect(publicIsValidDomainName('example.xn--p1ai')).toBe(true);
        expect(publicIsValidDomainName('example.invalid')).toBe(false);
        expectTypeOf(publicIsValidDomainName).toEqualTypeOf<(domain: string) => boolean>();
        expectTypeOf(DOMAIN_NAMES_EXTENSIONS).toEqualTypeOf<string[]>();
        expectTypeOf<DomainNamesExtensions>().toEqualTypeOf<string>();
    });
});

describe('isValidDomainName input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from domain',
        (whitespace) => {
            const value = 'example.com';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidDomainName(candidate)).toBe(true);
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
        ['example.com'],
        new String('example.com'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string domain (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidDomainName, undefined, [value])).toBe(false);
    });
});
