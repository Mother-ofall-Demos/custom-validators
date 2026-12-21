import { describe, expect, expectTypeOf, it } from 'vitest';
import { isValidDomainNameExtension } from './is-valid-domain-name-extension.validator.ts';

describe('isValidDomainNameExtension', () => {
    it.each(['com', 'org', 'net', 'uk', 'xn--p1ai', 'xn--fiqs8s'])(
        'accepts the exact bundled extension %s',
        (extension) => {
            expect(isValidDomainNameExtension(extension)).toBe(true);
        }
    );

    it.each([
        '',
        'invalid',
        'notarealtld',
        'c',
        'COM',
        'Com',
        'XN--P1AI',
        '.com',
        'com.',
        'co.uk',
        'example.com',
        'https://example.com',
        'com:443',
        'com/path',
        'com\u0000',
        'ｃｏｍ',
        'рф',
    ])(
        'rejects %j without normalization, suffix extraction, or Unicode conversion',
        (extension) => {
            expect(isValidDomainNameExtension(extension)).toBe(false);
        }
    );

    it.each([
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'a number', value: 1234 },
        { name: 'a bigint', value: 1234n },
        { name: 'a boolean', value: true },
        { name: 'NaN', value: NaN },
        { name: 'a symbol', value: Symbol('com') },
        { name: 'a plain object', value: {} },
        { name: 'an array', value: ['com'] },
        { name: 'a boxed string', value: new String('com') },
        { name: 'a string-like object', value: { toString: (): string => 'com' } },
    ])('rejects $name supplied at runtime without coercion', ({ value }) => {
        expect(Reflect.apply(isValidDomainNameExtension, undefined, [value])).toBe(false);
    });

    it('accepts a string and returns a plain boolean', () => {
        expectTypeOf(isValidDomainNameExtension).toEqualTypeOf<(extension: string) => boolean>();
    });
});

describe('isValidDomainNameExtension input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from extension',
        (whitespace) => {
            const value = 'com';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidDomainNameExtension(candidate)).toBe(true);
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
        ['com'],
        new String('com'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string extension (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidDomainNameExtension, undefined, [value])).toBe(false);
    });
});
