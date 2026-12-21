import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import { isValidUsername as publicIsValidUsername, type UsernameOptions } from '../../../index.ts';
import { isValidUsername } from './is-valid-username.validator.ts';

/** Independent oracle from code-unit ranges: ASCII 0-9, A-Z and a-z. */
function isAlphanumericCodeUnit(codeUnit: number): boolean {
    return (
        (codeUnit >= 0x30 && codeUnit <= 0x39) ||
        (codeUnit >= 0x41 && codeUnit <= 0x5a) ||
        (codeUnit >= 0x61 && codeUnit <= 0x7a)
    );
}

/** Independent oracle: printable ASCII from U+0021 to U+007E other than letters and digits. */
function isSymbolCodeUnit(codeUnit: number): boolean {
    return codeUnit >= 0x21 && codeUnit <= 0x7e && !isAlphanumericCodeUnit(codeUnit);
}

const ALL_SYMBOLS = Array.from({ length: 0x80 }, (_, codeUnit) => codeUnit)
    .filter(isSymbolCodeUnit)
    .map((codeUnit) => String.fromCharCode(codeUnit))
    .join('');

describe('isValidUsername', () => {
    it.each([
        { name: 'lowercase letters', username: 'alice' },
        { name: 'uppercase letters', username: 'ALICE' },
        { name: 'mixed case', username: 'AliceSmith' },
        { name: 'letters and digits', username: 'alice99' },
        { name: 'only digits', username: '007' },
        { name: 'an underscore', username: 'alice_smith' },
        { name: 'exactly the default minimum of 3 characters', username: 'abc' },
        { name: 'exactly the default maximum of 32 characters', username: 'a'.repeat(32) },
        { name: 'every default character', username: 'azAZ09_' },
    ])('accepts $name by default', ({ username }) => {
        expect(isValidUsername(username)).toBe(true);
        expect(isValidUsername(username, undefined)).toBe(true);
        expect(isValidUsername(username, {})).toBe(true);
        expect(
            isValidUsername(username, {
                minLength: undefined,
                maxLength: undefined,
                allowedSymbols: undefined,
            })
        ).toBe(true);
    });

    it.each([
        { name: 'an empty string', username: '' },
        { name: 'fewer than 3 characters', username: 'ab' },
        { name: 'more than 32 characters', username: 'a'.repeat(33) },
        { name: 'a period', username: 'alice.smith' },
        { name: 'a hyphen', username: 'alice-smith' },
        { name: 'an at sign', username: '@alice' },
        { name: 'an inner space', username: 'alice smith' },
        { name: 'a tab', username: 'alice\tsmith' },
        { name: 'a NUL character', username: 'alice\0' },
        { name: 'a non-ASCII letter', username: 'ålice' },
        { name: 'a Cyrillic lookalike letter', username: 'аdmin' },
        { name: 'a fullwidth letter', username: 'ａlice' },
        { name: 'a non-ASCII digit', username: 'alice٣' },
        { name: 'a zero-width space', username: 'ali​ce' },
        { name: 'a nonbreaking space', username: 'alice smith' },
        { name: 'an emoji', username: 'alice😀' },
        { name: 'a lone surrogate', username: 'alice\ud800' },
    ])('rejects $name by default', ({ username }) => {
        expect(isValidUsername(username)).toBe(false);
    });

    it.each([
        { name: 'the default underscore', allowedSymbols: '_' },
        { name: 'no symbols', allowedSymbols: '' },
        { name: 'every printable ASCII symbol', allowedSymbols: ALL_SYMBOLS },
    ])(
        'accepts exactly the letters, digits and $name among ASCII characters',
        ({ allowedSymbols }) => {
            const options = { allowedSymbols };

            for (let codeUnit = 0; codeUnit <= 0x7f; codeUnit++) {
                const character = String.fromCharCode(codeUnit);
                const expected =
                    isAlphanumericCodeUnit(codeUnit) ||
                    (isSymbolCodeUnit(codeUnit) && allowedSymbols.includes(character));
                const label = `U+${codeUnit.toString(16).padStart(4, '0')}`;

                expect(isValidUsername(`${character}ab`, options), `${label} first`).toBe(expected);
                expect(isValidUsername(`a${character}b`, options), `${label} inside`).toBe(
                    expected
                );
                expect(isValidUsername(`ab${character}`, options), `${label} last`).toBe(expected);
            }
        }
    );

    it('has exactly 32 printable ASCII symbols to choose from', () => {
        expect(ALL_SYMBOLS).toHaveLength(32);
        expect(ALL_SYMBOLS).toBe('!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~');
    });

    it('rejects every non-ASCII code unit in the Basic Multilingual Plane, whatever the symbols', () => {
        const options = { allowedSymbols: ALL_SYMBOLS };

        for (let codeUnit = 0x80; codeUnit <= 0xffff; codeUnit++) {
            if (isValidUsername(`ab${String.fromCharCode(codeUnit)}`, options)) {
                expect.fail(`U+${codeUnit.toString(16)} was accepted`);
            }
        }
    });

    it.each<{ allowedSymbols: string; valid: string[]; invalid: string[] }>([
        {
            allowedSymbols: '._-',
            valid: ['alice.smith', 'alice-smith', 'alice_smith', 'a.b-c_d'],
            invalid: ['alice+smith', 'alice@smith', 'alice smith'],
        },
        {
            allowedSymbols: '-',
            valid: ['alice-smith', 'alice'],
            invalid: ['alice_smith', 'alice.smith'],
        },
        {
            allowedSymbols: '',
            valid: ['alice', 'Alice99'],
            invalid: ['alice_smith', 'alice-smith'],
        },
        {
            allowedSymbols: '-._',
            valid: ['alice.smith', 'alice-smith', 'alice_smith'],
            invalid: ['alice+smith'],
        },
        {
            allowedSymbols: '__..',
            valid: ['alice.smith', 'alice_smith'],
            invalid: ['alice-smith'],
        },
    ])(
        'accepts letters, digits and only the configured symbols $allowedSymbols',
        ({ allowedSymbols, valid, invalid }) => {
            for (const username of valid) {
                expect(isValidUsername(username, { allowedSymbols })).toBe(true);
            }
            for (const username of invalid) {
                expect(isValidUsername(username, { allowedSymbols })).toBe(false);
            }
        }
    );

    it('compares symbols literally rather than as regular expression syntax', () => {
        const options = { allowedSymbols: ']\\^-.' };

        for (const username of ['a]b', 'a\\b', 'a^b', 'a-b', 'a.b']) {
            expect(isValidUsername(username, options)).toBe(true);
        }
        for (const username of ['a[b', 'a_b', 'a/b', 'a,b']) {
            expect(isValidUsername(username, options)).toBe(false);
        }
        expect(isValidUsername('a_b', { allowedSymbols: '.' })).toBe(false);
        expect(isValidUsername('a+b', { allowedSymbols: '*' })).toBe(false);
    });

    it.each(['.alice', 'alice.', 'al..ice', '...', '-rf', '_-.'])(
        'accepts %s because symbol placement and composition are not checked',
        (username) => {
            expect(isValidUsername(username, { allowedSymbols: '._-' })).toBe(true);
        }
    );

    it.each<{ name: string; options: UsernameOptions; valid: string[]; invalid: string[] }>([
        {
            name: 'a custom minimum with the default maximum',
            options: { minLength: 5 },
            valid: ['abcde', 'a'.repeat(32)],
            invalid: ['abcd', 'a'.repeat(33)],
        },
        {
            name: 'a custom maximum with the default minimum',
            options: { maxLength: 15 },
            valid: ['abc', 'a'.repeat(15)],
            invalid: ['ab', 'a'.repeat(16)],
        },
        {
            name: 'a single-character minimum',
            options: { minLength: 1 },
            valid: ['a', '_', '7'],
            invalid: [''],
        },
        {
            name: 'an exact length',
            options: { minLength: 8, maxLength: 8 },
            valid: ['abcdefgh'],
            invalid: ['abcdefg', 'abcdefghi'],
        },
        {
            name: 'no upper limit',
            options: { maxLength: Infinity },
            valid: ['abc', 'a'.repeat(10_000)],
            invalid: ['ab', `${'a'.repeat(10_000)}!`],
        },
        {
            name: 'the largest safe maximum',
            options: { maxLength: Number.MAX_SAFE_INTEGER },
            valid: ['abc', 'a'.repeat(1_000)],
            invalid: ['ab'],
        },
    ])('supports $name', ({ options, valid, invalid }) => {
        for (const username of valid) expect(isValidUsername(username, options)).toBe(true);
        for (const username of invalid) expect(isValidUsername(username, options)).toBe(false);
    });

    it('fails every username when the maximum is below the minimum', () => {
        for (const username of ['', 'a', 'abc', 'abcdefgh']) {
            expect(isValidUsername(username, { minLength: 10, maxLength: 5 })).toBe(false);
            expect(isValidUsername(username, { maxLength: 2 })).toBe(false);
            expect(isValidUsername(username, { minLength: 1, maxLength: 0 })).toBe(false);
            expect(isValidUsername(username, { minLength: 1, maxLength: -1 })).toBe(false);
        }
    });

    it('rejects malformed runtime minLength values instead of coercing or defaulting them', () => {
        for (const minLength of [
            0,
            -0,
            -1,
            1.5,
            NaN,
            Infinity,
            -Infinity,
            Number.MAX_SAFE_INTEGER + 1,
            null,
            '3',
            3n,
            true,
            {},
            [],
            new Number(3),
        ]) {
            expect(Reflect.apply(isValidUsername, undefined, ['alice', { minLength }])).toBe(false);
        }
    });

    it('rejects malformed runtime maxLength values instead of coercing or defaulting them', () => {
        for (const maxLength of [
            32.5,
            NaN,
            -Infinity,
            Number.MAX_SAFE_INTEGER + 1,
            null,
            '32',
            32n,
            false,
            {},
            [],
            new Number(32),
        ]) {
            expect(Reflect.apply(isValidUsername, undefined, ['alice', { maxLength }])).toBe(false);
        }
    });

    it.each<{ name: string; allowedSymbols: unknown }>([
        { name: 'a space', allowedSymbols: ' ' },
        { name: 'a symbol and a space', allowedSymbols: '_ ' },
        { name: 'a letter', allowedSymbols: 'a' },
        { name: 'a digit', allowedSymbols: '1' },
        { name: 'a tab', allowedSymbols: '\t' },
        { name: 'a DEL character', allowedSymbols: '\u007f' },
        { name: 'a nonbreaking space', allowedSymbols: ' ' },
        { name: 'a non-ASCII letter', allowedSymbols: 'é' },
        { name: 'an en dash', allowedSymbols: '–' },
        { name: 'a fullwidth low line', allowedSymbols: '＿' },
        { name: 'an emoji', allowedSymbols: '😀' },
        { name: 'a lone surrogate', allowedSymbols: '\ud800' },
        { name: 'null', allowedSymbols: null },
        { name: 'an array of symbols', allowedSymbols: ['_'] },
        { name: 'an array of several symbols', allowedSymbols: ['.', '_'] },
        { name: 'a boxed string', allowedSymbols: new String('_') },
        { name: 'a character code', allowedSymbols: 95 },
        { name: 'a boolean', allowedSymbols: true },
        { name: 'a regular expression', allowedSymbols: /_/ },
        { name: 'a set', allowedSymbols: new Set(['_']) },
    ])(
        'rejects $name as allowedSymbols instead of coercing or defaulting it',
        ({ allowedSymbols }) => {
            for (const username of ['alice', 'alice_smith']) {
                expect(
                    Reflect.apply(isValidUsername, undefined, [username, { allowedSymbols }])
                ).toBe(false);
            }
        }
    );

    it.each([
        null,
        true,
        3,
        'options',
        Symbol('options'),
        3n,
        [],
        [{ minLength: 1 }],
        (): number => 3,
    ])('rejects non-object or array runtime options %s', (options) => {
        expect(Reflect.apply(isValidUsername, undefined, ['alice', options])).toBe(false);
    });

    it.each<{ name: string; username: unknown }>([
        { name: 'a boxed string', username: new String('alice') },
        { name: 'a number', username: 12345 },
        { name: 'a bigint', username: 12345n },
        { name: 'null', username: null },
        { name: 'undefined', username: undefined },
        { name: 'a boolean', username: true },
        { name: 'a symbol', username: Symbol('alice') },
        { name: 'an array', username: ['alice'] },
        { name: 'an object', username: { length: 5 } },
        { name: 'a function', username: (): string => 'alice' },
    ])('rejects $name as the username without coercion', ({ username }) => {
        expect(Reflect.apply(isValidUsername, undefined, [username])).toBe(false);
        expect(
            Reflect.apply(isValidUsername, undefined, [username, { minLength: 1, maxLength: 99 }])
        ).toBe(false);
    });

    it('rejects a missing runtime username', () => {
        expect(Reflect.apply(isValidUsername, undefined, [])).toBe(false);
    });

    it('does not call conversion hooks on the username or option values', () => {
        const conversion = vi.fn(() => {
            throw new Error('Unexpected conversion');
        });
        const convertible = {
            [Symbol.toPrimitive]: conversion,
            toString: conversion,
            valueOf: conversion,
        };

        expect(Reflect.apply(isValidUsername, undefined, [convertible])).toBe(false);
        for (const key of ['minLength', 'maxLength', 'allowedSymbols']) {
            expect(
                Reflect.apply(isValidUsername, undefined, ['alice', { [key]: convertible }])
            ).toBe(false);
        }
        expect(conversion).not.toHaveBeenCalled();
    });

    it('propagates errors from option property access', () => {
        const options = Object.defineProperty({}, 'allowedSymbols', {
            get: (): never => {
                throw new Error('Option getter failed');
            },
        });

        expect(() => isValidUsername('alice', options)).toThrow('Option getter failed');
    });

    it('accepts frozen options without mutating them and ignores unrelated properties', () => {
        const options = Object.freeze({
            minLength: 4,
            maxLength: 12,
            allowedSymbols: '.',
            reserved: ['admin'],
        });

        for (let call = 0; call < 3; call++) {
            expect(isValidUsername('admin', options)).toBe(true);
            expect(isValidUsername('alice.smith', options)).toBe(true);
            expect(isValidUsername('alice_smith', options)).toBe(false);
        }
        expect(options).toEqual({
            minLength: 4,
            maxLength: 12,
            allowedSymbols: '.',
            reserved: ['admin'],
        });
    });

    it('exports the validator and its options type from the package entry point', () => {
        expect(publicIsValidUsername).toBe(isValidUsername);
        expectTypeOf(publicIsValidUsername).toEqualTypeOf<
            (username: string, options?: UsernameOptions) => boolean
        >();
        expectTypeOf<UsernameOptions>().toEqualTypeOf<{
            readonly minLength?: number;
            readonly maxLength?: number;
            readonly allowedSymbols?: string;
        }>();
        expect(publicIsValidUsername('alice_99')).toBe(true);
        expect(publicIsValidUsername('alice.smith', { allowedSymbols: '.' })).toBe(true);
        expect(publicIsValidUsername('al')).toBe(false);
    });
});

describe('isValidUsername input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from username',
        (whitespace) => {
            const value = 'alice_99';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidUsername(candidate)).toBe(true);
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
        ['alice_99'],
        new String('alice_99'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string username (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidUsername, undefined, [value])).toBe(false);
    });
});
