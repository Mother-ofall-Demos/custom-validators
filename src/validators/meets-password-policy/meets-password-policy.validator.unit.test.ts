import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import {
    meetsPasswordPolicy as publicMeetsPasswordPolicy,
    type PasswordPolicy,
} from '../../../index.ts';
import { meetsPasswordPolicy } from './meets-password-policy.validator.ts';

// Independent class listings, written out rather than derived from the implementation.
const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz';
const UPPERCASE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const DIGITS = '0123456789';
const SYMBOLS = '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~';

describe('meetsPasswordPolicy', () => {
    it.each([
        { name: 'an empty password', password: '', expected: false },
        { name: 'seven code points', password: 'a'.repeat(7), expected: false },
        { name: 'eight code points', password: 'a'.repeat(8), expected: true },
        {
            name: 'a passphrase with spaces',
            password: 'correct horse battery staple',
            expected: true,
        },
        { name: 'sixty-four code points', password: 'a'.repeat(64), expected: true },
        { name: 'sixty-five code points', password: 'a'.repeat(65), expected: false },
    ])('applies the default 8–64 length to $name', ({ password, expected }) => {
        expect(meetsPasswordPolicy(password)).toBe(expected);
        expect(meetsPasswordPolicy(password, undefined)).toBe(expected);
        expect(meetsPasswordPolicy(password, {})).toBe(expected);
        expect(
            meetsPasswordPolicy(password, {
                minLength: undefined,
                maxLength: undefined,
                minLowercase: undefined,
                minUppercase: undefined,
                minDigits: undefined,
                minSymbols: undefined,
                patterns: undefined,
            })
        ).toBe(expected);
    });

    it.each([
        { name: 'only lowercase letters', password: 'aaaaaaaa' },
        { name: 'only digits', password: '12345678' },
        { name: 'only spaces', password: ' '.repeat(8) },
        { name: 'only symbols', password: '!@#$%^&*' },
        { name: 'non-ASCII letters', password: 'пароль-пароль' },
        { name: 'control characters', password: '\t\n\r\u0000abcd' },
    ])('imposes no composition rules by default for $name', ({ password }) => {
        expect(meetsPasswordPolicy(password)).toBe(true);
    });

    it('counts Unicode code points rather than UTF-16 code units', () => {
        const emoji = '\u{1F600}';
        expect(emoji.length).toBe(2);
        expect(meetsPasswordPolicy(emoji.repeat(4))).toBe(false);
        expect(meetsPasswordPolicy(emoji.repeat(8))).toBe(true);
        expect(meetsPasswordPolicy(emoji.repeat(64))).toBe(true);
        expect(meetsPasswordPolicy(emoji.repeat(65))).toBe(false);
        expect(meetsPasswordPolicy(emoji.repeat(3), { minLength: 3, maxLength: 3 })).toBe(true);
    });

    it('counts combining characters separately without normalizing', () => {
        const decomposed = 'é'.repeat(4);
        expect(meetsPasswordPolicy(decomposed)).toBe(true);
        expect(meetsPasswordPolicy(decomposed.normalize('NFC'))).toBe(false);
        expect(meetsPasswordPolicy(' password ', { maxLength: 9 })).toBe(false);
    });

    it.each([
        { name: 'a lone high surrogate', password: 'abcdefgh\ud800' },
        { name: 'a lone low surrogate', password: '\udc00abcdefgh' },
        { name: 'a reversed surrogate pair', password: 'abcdefgh\udc00\ud800' },
    ])('rejects $name as malformed UTF-16', ({ password }) => {
        expect(meetsPasswordPolicy(password)).toBe(false);
        expect(meetsPasswordPolicy(password, { minLength: 0, maxLength: Infinity })).toBe(false);
    });

    it.each<{ name: string; policy: PasswordPolicy; valid: string[]; invalid: string[] }>([
        {
            name: 'a single-factor 15 code point minimum',
            policy: { minLength: 15 },
            valid: ['long passphrase', 'a'.repeat(64)],
            invalid: ['fourteen chars', 'a'.repeat(65)],
        },
        {
            name: 'an unlimited maximum',
            policy: { maxLength: Infinity },
            valid: ['a'.repeat(8), 'a'.repeat(10_000)],
            invalid: ['a'.repeat(7)],
        },
        {
            name: 'a zero minimum',
            policy: { minLength: 0 },
            valid: ['', 'a', 'a'.repeat(64)],
            invalid: ['a'.repeat(65)],
        },
        {
            name: 'an exact length',
            policy: { minLength: 12, maxLength: 12 },
            valid: ['a'.repeat(12)],
            invalid: ['a'.repeat(11), 'a'.repeat(13)],
        },
        {
            name: 'a maximum below the default minimum when the minimum is lowered',
            policy: { minLength: 4, maxLength: 6 },
            valid: ['abcd', 'abcdef'],
            invalid: ['abc', 'abcdefg'],
        },
    ])('supports $name', ({ policy, valid, invalid }) => {
        for (const password of valid) expect(meetsPasswordPolicy(password, policy)).toBe(true);
        for (const password of invalid) expect(meetsPasswordPolicy(password, policy)).toBe(false);
    });

    it.each([
        { key: 'minLowercase', members: LOWERCASE },
        { key: 'minUppercase', members: UPPERCASE },
        { key: 'minDigits', members: DIGITS },
        { key: 'minSymbols', members: SYMBOLS },
    ])('counts exactly the ASCII members of $key', ({ key, members }) => {
        const printableAscii = Array.from({ length: 95 }, (_, index) =>
            String.fromCharCode(0x20 + index)
        );
        for (const character of printableAscii) {
            const policy = { minLength: 1, [key]: 1 };
            expect(meetsPasswordPolicy(character, policy)).toBe(members.includes(character));
        }
        expect(meetsPasswordPolicy(members, { [key]: members.length })).toBe(true);
        expect(meetsPasswordPolicy(members, { [key]: members.length + 1 })).toBe(false);
    });

    it.each([
        { key: 'minLowercase', password: 'Aa1!Aa1!', enough: 2, tooMany: 3 },
        { key: 'minUppercase', password: 'Aa1!Aa1!', enough: 2, tooMany: 3 },
        { key: 'minDigits', password: 'Aa1!Aa1!', enough: 2, tooMany: 3 },
        { key: 'minSymbols', password: 'Aa1!Aa1!', enough: 2, tooMany: 3 },
    ])('requires the configured number for $key', ({ key, password, enough, tooMany }) => {
        expect(meetsPasswordPolicy(password, { [key]: 0 })).toBe(true);
        expect(meetsPasswordPolicy(password, { [key]: enough })).toBe(true);
        expect(meetsPasswordPolicy(password, { [key]: tooMany })).toBe(false);
        expect(meetsPasswordPolicy('        ', { [key]: 1 })).toBe(false);
    });

    it.each([
        { name: 'accented Latin letters', password: 'ééééÉÉÉÉ', key: 'minLowercase' },
        { name: 'accented Latin capitals', password: 'ÉÉÉÉÉÉÉÉ', key: 'minUppercase' },
        { name: 'Greek capitals', password: 'ΑΒΓΔΕΖΗΘ', key: 'minUppercase' },
        { name: 'fullwidth capitals', password: 'ＡＢＣＤＥＦＧＨ', key: 'minUppercase' },
        { name: 'Arabic-Indic digits', password: '٠١٢٣٤٥٦٧', key: 'minDigits' },
        { name: 'fullwidth digits', password: '０１２３４５６７', key: 'minDigits' },
        { name: 'non-ASCII symbols', password: '€£§©®±×÷', key: 'minSymbols' },
        { name: 'spaces', password: '        ', key: 'minSymbols' },
        { name: 'emoji', password: '\u{1F600}'.repeat(8), key: 'minSymbols' },
    ])('does not count $name toward $key', ({ password, key }) => {
        expect(meetsPasswordPolicy(password)).toBe(true);
        expect(meetsPasswordPolicy(password, { [key]: 1 })).toBe(false);
    });

    it('combines length and class requirements', () => {
        const policy: PasswordPolicy = {
            minLength: 12,
            minLowercase: 1,
            minUppercase: 1,
            minDigits: 1,
            minSymbols: 1,
        };
        expect(meetsPasswordPolicy('Tr0ub4dor&3x', policy)).toBe(true);
        expect(meetsPasswordPolicy('Tr0ub4dor&3', policy)).toBe(false);
        expect(meetsPasswordPolicy('tr0ub4dor&3x', policy)).toBe(false);
        expect(meetsPasswordPolicy('TR0UB4DOR&3X', policy)).toBe(false);
        expect(meetsPasswordPolicy('Troubadour&x', policy)).toBe(false);
        expect(meetsPasswordPolicy('Tr0ub4dor 3x', policy)).toBe(false);
    });

    it('fails every password under an unsatisfiable policy', () => {
        const policy = { minLength: 0, maxLength: 4, minLowercase: 3, minDigits: 2 };
        for (const password of ['', 'abc12', 'abc1', 'ab12', 'abcd']) {
            expect(meetsPasswordPolicy(password, policy)).toBe(false);
        }
    });

    it('requires every configured pattern to match', () => {
        const policy = { patterns: [/^\S*$/, /\p{Lu}/u, /(?<!x)y/] };
        expect(meetsPasswordPolicy('ÉcoleNormaley', policy)).toBe(true);
        expect(meetsPasswordPolicy('École Normaley', policy)).toBe(false);
        expect(meetsPasswordPolicy('écolenormaley', policy)).toBe(false);
        expect(meetsPasswordPolicy('ÉcoleNormalexy', policy)).toBe(false);
        expect(meetsPasswordPolicy('ÉcoleNormalexyy', policy)).toBe(true);
        expect(meetsPasswordPolicy('anything goes', { patterns: [] })).toBe(true);
    });

    it('expresses forbidden content with a negative lookahead pattern', () => {
        const policy = { patterns: [/^(?!.*password)/i] };
        expect(meetsPasswordPolicy('my secret phrase', policy)).toBe(true);
        expect(meetsPasswordPolicy('MyPassword123', policy)).toBe(false);
    });

    it('applies length, class and pattern requirements together', () => {
        const policy = { minLength: 10, minDigits: 1, patterns: [/^[^@]*$/] };
        expect(meetsPasswordPolicy('abcdefghi1', policy)).toBe(true);
        expect(meetsPasswordPolicy('abcdefgh1', policy)).toBe(false);
        expect(meetsPasswordPolicy('abcdefghij', policy)).toBe(false);
        expect(meetsPasswordPolicy('abcdefgh@1', policy)).toBe(false);
    });

    it('gives repeatable results for global and sticky patterns without touching lastIndex', () => {
        const global = /[0-9]/g;
        const sticky = /[A-Z]/y;
        global.lastIndex = 7;
        sticky.lastIndex = 3;
        const policy = { patterns: [global, sticky] };
        for (let call = 0; call < 3; call++) {
            expect(meetsPasswordPolicy('Password1', policy)).toBe(true);
            expect(meetsPasswordPolicy('password1', policy)).toBe(false);
        }
        expect(global.lastIndex).toBe(7);
        expect(sticky.lastIndex).toBe(3);
        expect(meetsPasswordPolicy('passworD1', { patterns: [/[A-Z]/y] })).toBe(false);
    });

    it('accepts frozen patterns, pattern arrays and policies without mutating them', () => {
        const pattern = Object.freeze(/[0-9]/g);
        const patterns = Object.freeze([pattern]);
        const policy = Object.freeze({ minLength: 9, minUppercase: 1, patterns });
        for (let call = 0; call < 3; call++) {
            expect(meetsPasswordPolicy('Password1', policy)).toBe(true);
            expect(meetsPasswordPolicy('Password', policy)).toBe(false);
        }
        expect(policy).toEqual({ minLength: 9, minUppercase: 1, patterns: [pattern] });
        expect(pattern.lastIndex).toBe(0);
    });

    it.each(['minLength', 'minLowercase', 'minUppercase', 'minDigits', 'minSymbols'])(
        'rejects malformed runtime %s values instead of coercing or defaulting them',
        (key) => {
            for (const value of [
                -1,
                1.5,
                NaN,
                Infinity,
                -Infinity,
                Number.MAX_SAFE_INTEGER + 1,
                null,
                '8',
                8n,
                true,
                {},
                [],
                new Number(8),
            ]) {
                expect(
                    Reflect.apply(meetsPasswordPolicy, undefined, [
                        'Aa1!Aa1!Aa1!',
                        { [key]: value },
                    ])
                ).toBe(false);
            }
        }
    );

    it('accepts -0 as a zero minimum', () => {
        expect(meetsPasswordPolicy('', { minLength: -0 })).toBe(true);
        expect(meetsPasswordPolicy('password', { minSymbols: -0 })).toBe(true);
    });

    it('rejects malformed runtime maxLength values instead of coercing or defaulting them', () => {
        for (const value of [
            7,
            -1,
            64.5,
            NaN,
            -Infinity,
            Number.MAX_SAFE_INTEGER + 1,
            null,
            '64',
            64n,
            false,
            {},
            new Number(64),
        ]) {
            expect(
                Reflect.apply(meetsPasswordPolicy, undefined, ['password', { maxLength: value }])
            ).toBe(false);
        }
        expect(meetsPasswordPolicy('password', { maxLength: Number.MAX_SAFE_INTEGER })).toBe(true);
    });

    it('fails every password when the maximum is below the minimum', () => {
        expect(meetsPasswordPolicy('abcdefgh', { minLength: 10, maxLength: 5 })).toBe(false);
        expect(meetsPasswordPolicy('abcdefgh', { maxLength: 7 })).toBe(false);
        expect(meetsPasswordPolicy('', { minLength: 1, maxLength: 0 })).toBe(false);
    });

    it.each<unknown>([
        null,
        /[0-9]/,
        '[0-9]',
        ['[0-9]'],
        [/[0-9]/, '[A-Z]'],
        [null],
        [{ source: '[0-9]', flags: '' }],
        new Set([/[0-9]/]),
        {},
        0,
    ])('rejects malformed runtime patterns %s', (patterns) => {
        expect(Reflect.apply(meetsPasswordPolicy, undefined, ['Password1', { patterns }])).toBe(
            false
        );
    });

    it.each([
        null,
        true,
        8,
        'policy',
        Symbol('policy'),
        8n,
        [],
        [{ minLength: 1 }],
        (): number => 8,
    ])('rejects non-object or array runtime policies %s', (policy) => {
        expect(Reflect.apply(meetsPasswordPolicy, undefined, ['password', policy])).toBe(false);
    });

    it.each<{ name: string; password: unknown }>([
        { name: 'a boxed string', password: new String('password') },
        { name: 'a number', password: 12345678 },
        { name: 'a bigint', password: 12345678n },
        { name: 'null', password: null },
        { name: 'undefined', password: undefined },
        { name: 'an array of characters', password: [...'password'] },
        { name: 'a symbol', password: Symbol('password') },
        { name: 'a plain object', password: {} },
        { name: 'a function', password: (): string => 'password' },
    ])('rejects $name as a runtime password without coercion', ({ password }) => {
        expect(Reflect.apply(meetsPasswordPolicy, undefined, [password])).toBe(false);
        expect(Reflect.apply(meetsPasswordPolicy, undefined, [password, { minLength: 0 }])).toBe(
            false
        );
    });

    it('rejects a missing runtime password', () => {
        expect(Reflect.apply(meetsPasswordPolicy, undefined, [])).toBe(false);
    });

    it('does not call conversion hooks on the password or policy values', () => {
        const conversion = vi.fn(() => {
            throw new Error('Unexpected conversion');
        });
        const convertible = {
            [Symbol.toPrimitive]: conversion,
            toString: conversion,
            valueOf: conversion,
        };
        expect(Reflect.apply(meetsPasswordPolicy, undefined, [convertible])).toBe(false);
        expect(
            Reflect.apply(meetsPasswordPolicy, undefined, ['password', { minLength: convertible }])
        ).toBe(false);
        expect(
            Reflect.apply(meetsPasswordPolicy, undefined, ['password', { maxLength: convertible }])
        ).toBe(false);
        expect(conversion).not.toHaveBeenCalled();
    });

    it('propagates errors from policy property access', () => {
        const error = new Error('Cannot read minimum length');
        const policy = {
            get minLength(): number {
                throw error;
            },
        };
        expect(() => meetsPasswordPolicy('password', policy)).toThrow(error);
    });

    it('ignores unrelated policy properties', () => {
        const policy = { minLength: 10, description: 'staff accounts', requireUppercase: true };
        expect(meetsPasswordPolicy('abcdefghij', policy)).toBe(true);
        expect(meetsPasswordPolicy('abcdefghi', policy)).toBe(false);
    });

    it('exports the validator and its policy type from the package entry point', () => {
        expect(publicMeetsPasswordPolicy).toBe(meetsPasswordPolicy);
        expect(publicMeetsPasswordPolicy('correct horse battery staple')).toBe(true);
        expect(publicMeetsPasswordPolicy('Passw0rd!', { minSymbols: 2 })).toBe(false);
        expectTypeOf(publicMeetsPasswordPolicy).toEqualTypeOf<
            (password: string, policy?: PasswordPolicy) => boolean
        >();
        expectTypeOf<PasswordPolicy>().toEqualTypeOf<{
            readonly minLength?: number;
            readonly maxLength?: number;
            readonly minLowercase?: number;
            readonly minUppercase?: number;
            readonly minDigits?: number;
            readonly minSymbols?: number;
            readonly patterns?: readonly RegExp[];
        }>();
    });
});
