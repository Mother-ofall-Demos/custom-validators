import { createHash } from 'node:crypto';
import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import { hasConfusableCharacters as publicHasConfusableCharacters } from '../../../index.ts';
import { ASCII_CONFUSABLE_CHARACTERS } from '../../enums/ascii-confusable-characters.enum.ts';
import { hasConfusableCharacters } from './has-confusable-characters.validator.ts';

describe('hasConfusableCharacters', () => {
    it.each([
        { name: 'Cyrillic a mixed with Latin', value: 'p\u0430ypal' },
        { name: 'entirely Cyrillic lookalikes', value: '\u0440\u0430\u0443\u0440\u0430\u04cf' },
        { name: 'Greek capital letters', value: '\u0391\u0392\u039f' },
        { name: 'a dotless Latin i', value: '\u0131' },
        { name: 'a Kelvin sign', value: '\u212a' },
        { name: 'a Cherokee letter', value: '\u13aa' },
        { name: 'a Lisu letter', value: '\ua4ee' },
        { name: 'an Arabic-Indic digit', value: '\u0661' },
        { name: 'a mathematical astral letter', value: '\u{1d400}' },
        { name: 'a mathematical astral digit', value: '\u{1d7ce}' },
        { name: 'an outlined astral letter', value: '\u{1ccd6}' },
        { name: 'a ligature mapping to multiple ASCII characters', value: '\ufb00' },
        { name: 'a Roman numeral', value: '\u2163' },
        { name: 'a minus sign', value: '\u2212' },
        { name: 'a curly quote', value: '\u2019' },
        { name: 'an ellipsis mapping to three dots', value: '\u2026' },
        { name: 'a nonbreaking space', value: '\u00a0' },
        { name: 'fullwidth letters', value: '\uff21\uff22\uff23' },
        { name: 'fullwidth digits', value: '\uff10\uff11\uff19' },
        { name: 'fullwidth punctuation', value: '\uff0e' },
        { name: 'a lookalike after ordinary astral text', value: '\u{1f600}a\u0430' },
        { name: 'a lookalike after a lone surrogate', value: '\ud800\u0430' },
        { name: 'a lookalike surrounded by whitespace', value: ' \u0430\n' },
        { name: 'a lookalike late in a long string', value: 'a'.repeat(10_000) + '\u0430' },
    ])('flags $name', ({ value }) => {
        expect(hasConfusableCharacters(value)).toBe(true);
    });

    it.each([
        { name: 'empty text', value: '' },
        { name: 'ordinary ASCII', value: 'paypal Admin_123@example.com' },
        { name: 'ASCII lookalikes', value: 'Il1 O0 rn m' },
        { name: 'an accented Latin word', value: 'café' },
        { name: 'a decomposed accent', value: 'cafe\u0301' },
        { name: 'German sharp s', value: 'straße' },
        { name: 'Chinese text', value: '中文' },
        { name: 'Japanese text', value: '日本語' },
        { name: 'Korean text', value: '한국어' },
        { name: 'an unmapped cross-script lookalike', value: '\u4e00' },
        { name: 'emoji', value: '\u{1f600}\u{1f680}' },
        { name: 'a zero width space', value: 'pay\u200bpal' },
        { name: 'a bidirectional override', value: 'pay\u202epal' },
        { name: 'punycode without decoding', value: 'xn--pypal-4ve.com' },
        { name: 'percent escapes without decoding', value: '%D0%B0' },
        { name: 'a lone high surrogate', value: '\ud835' },
        { name: 'a lone low surrogate', value: '\udc00' },
        { name: 'an invalid surrogate sequence', value: '\udc00\ud835' },
        { name: 'below the fullwidth range', value: '\uff00' },
        { name: 'above the fullwidth range', value: '\uff5f' },
    ])('does not flag $name', ({ value }) => {
        expect(hasConfusableCharacters(value)).toBe(false);
    });

    it('does not flag any ASCII character, including controls', () => {
        const ascii = Array.from({ length: 128 }, (_, code) => String.fromCharCode(code)).join('');
        expect(hasConfusableCharacters(ascii)).toBe(false);
    });

    it('flags every fullwidth ASCII form, including both endpoints', () => {
        for (let codePoint = 0xff01; codePoint <= 0xff5e; codePoint++) {
            expect(hasConfusableCharacters(String.fromCodePoint(codePoint))).toBe(true);
        }
    });

    it('preserves the pinned inventory count and sorted UTF-8 digest', () => {
        expect(ASCII_CONFUSABLE_CHARACTERS.size).toBe(1916);
        const digest = createHash('sha256')
            .update([...ASCII_CONFUSABLE_CHARACTERS].join(''))
            .digest('hex');
        expect(digest).toBe('fea31d2fd88ff740814fbf0a15bbfeb2384d96eafc9af38575c4734230dc5b03');
    });

    it.each([
        undefined,
        null,
        0,
        NaN,
        Infinity,
        true,
        false,
        1n,
        Symbol('а'),
        {},
        [],
        ['а'],
        new String('а'),
        (): string => 'а',
    ])('rejects non-string runtime input %s without coercion', (value) => {
        expect(Reflect.apply(hasConfusableCharacters, undefined, [value])).toBe(false);
    });

    it('returns false for a missing runtime argument', () => {
        expect(Reflect.apply(hasConfusableCharacters, undefined, [])).toBe(false);
    });

    it('does not invoke conversion hooks', () => {
        const conversion = vi.fn(() => {
            throw new Error('Unexpected coercion');
        });
        const value = {
            [Symbol.toPrimitive]: conversion,
            toString: conversion,
            valueOf: conversion,
        };
        expect(Reflect.apply(hasConfusableCharacters, undefined, [value])).toBe(false);
        expect(conversion).not.toHaveBeenCalled();
    });

    it('exports the validator from the package entry point', () => {
        expect(publicHasConfusableCharacters).toBe(hasConfusableCharacters);
        expect(publicHasConfusableCharacters('p\u0430ypal')).toBe(true);
        expect(publicHasConfusableCharacters('paypal')).toBe(false);
        expectTypeOf(publicHasConfusableCharacters).toEqualTypeOf<(value: string) => boolean>();
    });
});
