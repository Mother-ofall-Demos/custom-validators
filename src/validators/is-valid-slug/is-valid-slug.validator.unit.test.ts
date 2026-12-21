import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import { isValidSlug as publicIsValidSlug } from '../../../index.ts';
import { isValidSlug } from './is-valid-slug.validator.ts';

/** Independent oracle from code-unit ranges: ASCII 0-9, A-Z, a-z and hyphen-minus. */
function isSlugCodeUnit(codeUnit: number): boolean {
    return (
        (codeUnit >= 0x30 && codeUnit <= 0x39) ||
        (codeUnit >= 0x41 && codeUnit <= 0x5a) ||
        (codeUnit >= 0x61 && codeUnit <= 0x7a) ||
        codeUnit === 0x2d
    );
}

describe('isValidSlug', () => {
    it.each([
        { name: 'a single word', slug: 'hello' },
        { name: 'hyphen-separated words', slug: 'hello-world' },
        { name: 'words and numbers', slug: 'post-123-draft-2' },
        { name: 'only digits', slug: '2024' },
        { name: 'a leading zero', slug: '007-agent' },
        { name: 'uppercase letters', slug: 'HELLO-WORLD' },
        { name: 'mixed case', slug: 'Hello-World-2024' },
        { name: 'a single lowercase letter', slug: 'a' },
        { name: 'a single uppercase letter', slug: 'Z' },
        { name: 'a single digit', slug: '0' },
        {
            name: 'every allowed character',
            slug: 'abcdefghijklmnopqrstuvwxyz-ABCDEFGHIJKLMNOPQRSTUVWXYZ-0123456789',
        },
        { name: 'a very long slug', slug: 'a'.repeat(10_000) },
    ])('accepts $name', ({ slug }) => {
        expect(isValidSlug(slug)).toBe(true);
    });

    it.each([
        { name: 'a single hyphen', slug: '-' },
        { name: 'only hyphens', slug: '---' },
        { name: 'a leading hyphen', slug: '-hello' },
        { name: 'a trailing hyphen', slug: 'hello-' },
        { name: 'consecutive hyphens', slug: 'hello--world' },
        { name: 'hyphens at both ends', slug: '-hello-world-' },
    ])('accepts $name because hyphen placement is not checked', ({ slug }) => {
        expect(isValidSlug(slug)).toBe(true);
    });

    it('accepts exactly the ASCII letters, digits and hyphen-minus among ASCII characters', () => {
        for (let codeUnit = 0; codeUnit <= 0x7f; codeUnit++) {
            const character = String.fromCharCode(codeUnit);
            const expected = isSlugCodeUnit(codeUnit);
            expect(isValidSlug(character), `U+${codeUnit.toString(16)}`).toBe(expected);
            expect(isValidSlug(`a${character}b`), `U+${codeUnit.toString(16)} inside`).toBe(
                expected
            );
        }
    });

    it('rejects every non-ASCII code unit in the Basic Multilingual Plane', () => {
        for (let codeUnit = 0x80; codeUnit <= 0xffff; codeUnit++) {
            if (isValidSlug(`a${String.fromCharCode(codeUnit)}b`)) {
                expect.fail(`U+${codeUnit.toString(16)} was accepted`);
            }
        }
    });

    it.each([
        { name: 'an empty string', slug: '' },
        { name: 'a space', slug: 'hello world' },
        { name: 'a tab', slug: 'hello\tworld' },
        { name: 'a nonbreaking space', slug: 'hello world' },
        { name: 'an underscore', slug: 'hello_world' },
        { name: 'a dot', slug: 'hello.world' },
        { name: 'a slash', slug: 'blog/hello' },
        { name: 'a leading slash', slug: '/hello' },
        { name: 'a percent-encoded space', slug: 'hello%20world' },
        { name: 'a query string', slug: 'hello?draft=1' },
        { name: 'a fragment', slug: 'hello#top' },
        { name: 'a plus sign', slug: 'c++' },
        { name: 'an accented letter', slug: 'café' },
        { name: 'a decomposed accented letter', slug: 'café' },
        { name: 'German sharp s', slug: 'straße' },
        { name: 'a Cyrillic lookalike', slug: 'hеllo' },
        { name: 'a Greek word', slug: 'καλημέρα' },
        { name: 'CJK characters', slug: '你好' },
        { name: 'a dotless i', slug: 'ıstanbul' },
        { name: 'the Kelvin sign', slug: 'K' },
        { name: 'fullwidth letters', slug: 'ｈｅｌｌｏ' },
        { name: 'fullwidth digits', slug: '２０２４' },
        { name: 'Arabic-Indic digits', slug: '٢٠٢٤' },
        { name: 'a Unicode hyphen', slug: 'hello‐world' },
        { name: 'a nonbreaking hyphen', slug: 'hello‑world' },
        { name: 'an en dash', slug: 'hello–world' },
        { name: 'an em dash', slug: 'hello—world' },
        { name: 'a minus sign', slug: 'hello−world' },
        { name: 'a soft hyphen', slug: 'hello­world' },
        { name: 'a zero-width space', slug: 'hello​world' },
        { name: 'an emoji', slug: 'hello-\u{1F600}' },
        { name: 'an astral letter', slug: 'hello-\u{1D400}' },
        { name: 'a lone high surrogate', slug: 'hello\ud800' },
        { name: 'a lone low surrogate', slug: '\udc00hello' },
    ])('rejects $name', ({ slug }) => {
        expect(isValidSlug(slug)).toBe(false);
    });

    it.each<{ name: string; slug: unknown }>([
        { name: 'null', slug: null },
        { name: 'undefined', slug: undefined },
        { name: 'zero', slug: 0 },
        { name: 'a number', slug: 2024 },
        { name: 'NaN', slug: NaN },
        { name: 'false', slug: false },
        { name: 'true', slug: true },
        { name: 'a bigint', slug: 2024n },
        { name: 'a symbol', slug: Symbol('hello-world') },
        { name: 'a boxed string', slug: new String('hello-world') },
        { name: 'a single-element array', slug: ['hello-world'] },
        { name: 'a plain object', slug: {} },
        { name: 'a function', slug: (): string => 'hello-world' },
    ])('rejects $name as a runtime input without coercion', ({ slug }) => {
        expect(Reflect.apply(isValidSlug, undefined, [slug])).toBe(false);
    });

    it('rejects a missing runtime input', () => {
        expect(Reflect.apply(isValidSlug, undefined, [])).toBe(false);
    });

    it('does not call conversion hooks on runtime inputs', () => {
        const conversion = vi.fn(() => {
            throw new Error('Unexpected conversion');
        });
        const sluglike = {
            [Symbol.toPrimitive]: conversion,
            toString: conversion,
            valueOf: conversion,
        };
        expect(Reflect.apply(isValidSlug, undefined, [sluglike])).toBe(false);
        expect(conversion).not.toHaveBeenCalled();
    });

    it('exports the validator from the package entry point', () => {
        expect(publicIsValidSlug).toBe(isValidSlug);
        expect(publicIsValidSlug('hello-world')).toBe(true);
        expect(publicIsValidSlug('hello_world')).toBe(false);
        expectTypeOf(publicIsValidSlug).toEqualTypeOf<(slug: string) => boolean>();
    });
});

describe('isValidSlug input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from slug',
        (whitespace) => {
            const value = 'hello-world';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidSlug(candidate)).toBe(true);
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
        ['hello-world'],
        new String('hello-world'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string slug (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidSlug, undefined, [value])).toBe(false);
    });
});
