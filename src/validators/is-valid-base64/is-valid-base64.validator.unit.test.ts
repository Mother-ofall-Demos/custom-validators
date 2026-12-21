import { Buffer } from 'node:buffer';
import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import { isValidBase64 as publicIsValidBase64 } from '../../../index.ts';
import { isValidBase64 } from './is-valid-base64.validator.ts';

/** Independent oracle from code-unit ranges: ASCII A-Z, a-z, 0-9, + and /. */
function isAlphabetCodeUnit(codeUnit: number): boolean {
    return (
        (codeUnit >= 0x41 && codeUnit <= 0x5a) ||
        (codeUnit >= 0x61 && codeUnit <= 0x7a) ||
        (codeUnit >= 0x30 && codeUnit <= 0x39) ||
        codeUnit === 0x2b ||
        codeUnit === 0x2f
    );
}

/**
 * Independent procedural oracle for RFC 4648 section 4: whole 4-character quanta of alphabet
 * characters, where only the final quantum may end in one or two `=` padding characters.
 */
function isPaddedBase64(text: string): boolean {
    if (text.length % 4 !== 0) {
        return false;
    }

    const padding = text.endsWith('==') ? 2 : text.endsWith('=') ? 1 : 0;
    const data = text.slice(0, text.length - padding);

    for (let index = 0; index < data.length; index++) {
        if (!isAlphabetCodeUnit(data.charCodeAt(index))) {
            return false;
        }
    }

    return true;
}

/** Deterministic bytes of the given length, cycling through every byte value. */
function bytesOfLength(length: number): Buffer {
    return Buffer.from(Array.from({ length }, (_, index) => (index * 37 + length * 11) % 256));
}

/** Every string of up to maxLength characters drawn from the given symbols. */
function allStrings(symbols: readonly string[], maxLength: number): string[] {
    const strings = [''];

    for (let start = 0; start < strings.length; start++) {
        const prefix = strings[start] ?? '';

        if (prefix.length < maxLength) {
            for (const symbol of symbols) strings.push(prefix + symbol);
        }
    }

    return strings;
}

describe('isValidBase64', () => {
    it.each([
        { text: '', decoded: '' },
        { text: 'Zg==', decoded: 'f' },
        { text: 'Zm8=', decoded: 'fo' },
        { text: 'Zm9v', decoded: 'foo' },
        { text: 'Zm9vYg==', decoded: 'foob' },
        { text: 'Zm9vYmE=', decoded: 'fooba' },
        { text: 'Zm9vYmFy', decoded: 'foobar' },
    ])('accepts the RFC 4648 test vector "$text" for "$decoded"', ({ text, decoded }) => {
        expect(Buffer.from(decoded).toString('base64')).toBe(text);
        expect(isValidBase64(text)).toBe(true);
    });

    it('accepts standard encodings of every length from 0 to 96 bytes', () => {
        for (let length = 0; length <= 96; length++) {
            const encoded = bytesOfLength(length).toString('base64');

            expect(isValidBase64(encoded), `${length} bytes: ${encoded}`).toBe(true);
        }
    });

    it('accepts every alphabet character in every position of a quantum', () => {
        const encoded = Buffer.from(Array.from({ length: 256 }, (_, index) => index)).toString(
            'base64'
        );
        const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

        expect(new Set(encoded.replaceAll('=', '')).size).toBe(64);
        expect(isValidBase64(encoded)).toBe(true);

        for (const character of alphabet) {
            for (const position of [0, 1, 2, 3]) {
                const quantum = 'AAAA'.slice(0, position) + character + 'AAAA'.slice(position + 1);

                expect(isValidBase64(quantum), quantum).toBe(true);
            }
        }
    });

    it.each([
        { name: 'one data character', text: 'A' },
        { name: 'two data characters', text: 'AA' },
        { name: 'three data characters', text: 'AAA' },
        { name: 'five data characters', text: 'AAAAA' },
        { name: 'unpadded text for one byte', text: 'Zg' },
        { name: 'unpadded text for two bytes', text: 'Zm8' },
        { name: 'unpadded text for four bytes', text: 'Zm9vYg' },
        { name: 'only one padding character', text: '=' },
        { name: 'only two padding characters', text: '==' },
        { name: 'only three padding characters', text: '===' },
        { name: 'only padding characters', text: '====' },
        { name: 'three padding characters', text: 'A===' },
        { name: 'a padding-only quantum', text: 'AAAA====' },
        { name: 'too little padding', text: 'Zm9vYg=' },
        { name: 'too much padding', text: 'Zm9vYmE==' },
        { name: 'padding after a whole quantum', text: 'Zm9v=' },
        { name: 'padding at the start', text: '=AAA' },
        { name: 'padding inside a quantum', text: 'A=AA' },
        { name: 'data after padding', text: 'AA=A' },
        { name: 'concatenated padded encodings', text: 'Zg==Zg==' },
    ])('rejects $name', ({ text }) => {
        expect(isValidBase64(text)).toBe(false);
    });

    it('agrees with the RFC 4648 grammar on every short string of representative symbols', () => {
        const wideSymbols = ['A', 'z', '0', '+', '/', '=', '-', '_', ' ', '\n', 'é'];
        const narrowSymbols = ['A', '/', '=', '-'];
        let accepted = 0;

        for (const text of [...allStrings(wideSymbols, 4), ...allStrings(narrowSymbols, 8)]) {
            const expected = isPaddedBase64(text.replace(/^[ \n]+|[ \n]+$/g, ''));

            if (isValidBase64(text) !== expected) {
                expect.fail(`${JSON.stringify(text)} should give ${String(expected)}`);
            }
            if (expected) accepted++;
        }

        // Guards the oracle itself: both outcomes must occur in meaningful numbers.
        expect(accepted).toBeGreaterThan(1_000);
    });

    it('accepts exactly the 64 alphabet characters among all BMP code units', () => {
        for (let codeUnit = 0; codeUnit <= 0xffff; codeUnit++) {
            const character = String.fromCharCode(codeUnit);
            const expected = isAlphabetCodeUnit(codeUnit);

            // Neither position can hold padding, so = must fail here too.
            if (
                isValidBase64(`${character}AAA`) !== expected ||
                isValidBase64(`A${character}AA`) !== expected
            ) {
                expect.fail(`U+${codeUnit.toString(16).padStart(4, '0')}`);
            }
        }
    });

    it('rejects variants of valid encodings that are not padded standard base64', () => {
        for (let length = 1; length <= 96; length++) {
            const encoded = bytesOfLength(length).toString('base64');
            const label = `${length} bytes: ${encoded}`;

            if (encoded.endsWith('=')) {
                expect(isValidBase64(encoded.replace(/=+$/, '')), `${label} unpadded`).toBe(false);
            }
            if (/[+/]/.test(encoded)) {
                expect(isValidBase64(bytesOfLength(length).toString('base64url')), label).toBe(
                    false
                );
            }
            expect(isValidBase64(` ${encoded}`), `${label} leading space`).toBe(true);
            expect(isValidBase64(`${encoded}\n`), `${label} trailing line feed`).toBe(true);
            expect(isValidBase64(`data:;base64,${encoded}`), `${label} data URL`).toBe(false);
        }
    });

    it.each([
        { name: 'a line feed between quanta', text: 'Zm9v\nYmFy' },
        { name: 'a CRLF line break between quanta', text: 'Zm9v\r\nYmFy' },
        { name: 'a space between quanta', text: 'Zm9v YmFy' },
        { name: 'a tab between quanta', text: 'Zm9v\tYmFy' },
        { name: 'a nonbreaking space', text: 'Zm9v YmFy' },
        { name: 'URL-safe hyphen-minus', text: 'Zm9v-A==' },
        { name: 'URL-safe underscore', text: 'Zm9v_A==' },
        { name: 'a fullwidth letter', text: 'Ｚm9v' },
        { name: 'a non-ASCII digit', text: 'Zm9٣' },
        { name: 'a lone surrogate', text: 'Zm9\ud800' },
        { name: 'an emoji', text: 'Zm😀' },
        { name: 'a NUL character', text: 'Zm9\0' },
        { name: 'a data URL', text: 'data:text/plain;base64,Zm9v' },
        { name: 'percent-encoded padding', text: 'Zg%3D%3D' },
    ])('rejects $name', ({ text }) => {
        expect(isValidBase64(text)).toBe(false);
    });

    it('accepts wrapped MIME base64 only after line breaks are removed', () => {
        const encoded = bytesOfLength(120).toString('base64');
        const wrapped = encoded.match(/.{1,76}/g)?.join('\r\n') ?? '';

        expect(wrapped).toContain('\r\n');
        expect(isValidBase64(wrapped)).toBe(false);
        expect(isValidBase64(wrapped.replaceAll('\r\n', ''))).toBe(true);
    });

    it('accepts nonzero padding bits because the text is not decoded', () => {
        // YQ== is the canonical encoding of "a"; YR== differs only in its unused low bits.
        expect(Buffer.from('a').toString('base64')).toBe('YQ==');
        expect(Buffer.from('YR==', 'base64').toString()).toBe('a');
        expect(isValidBase64('YQ==')).toBe(true);
        expect(isValidBase64('YR==')).toBe(true);
        expect(isValidBase64('YWI=')).toBe(true);
        expect(isValidBase64('YWJ=')).toBe(true);
    });

    it.each(['test', 'user', 'null', 'true', 'abcd', '1234', 'HelloWorld12'])(
        'accepts the ordinary text %s because it is also valid base64',
        (text) => {
            expect(isValidBase64(text)).toBe(true);
        }
    );

    it('checks inputs of millions of characters without exhausting the regex stack', () => {
        // The previous grouped pattern threw a RangeError from about 3.73 million characters.
        for (const length of [4_000_000, 40_000_000]) {
            const encoded = 'QUJD'.repeat(length / 4);

            expect(isValidBase64(encoded)).toBe(true);
            expect(isValidBase64(`${encoded.slice(0, -4)}QQ==`)).toBe(true);
            expect(isValidBase64(`${encoded.slice(0, -1)}!`)).toBe(false);
            expect(
                isValidBase64(`${encoded.slice(0, length / 2)}=${encoded.slice(length / 2 + 1)}`)
            ).toBe(false);
            expect(isValidBase64(`${encoded}A`)).toBe(false);
        }
    });

    it.each<{ name: string; value: unknown }>([
        { name: 'a boxed string', value: new String('Zm9v') },
        { name: 'a number', value: 1234 },
        { name: 'a bigint', value: 1234n },
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'a boolean', value: true },
        { name: 'a symbol', value: Symbol('Zm9v') },
        { name: 'an array of base64 text', value: ['Zm9v'] },
        { name: 'a Buffer', value: Buffer.from('Zm9v') },
        { name: 'a Uint8Array', value: new Uint8Array([0x5a, 0x6d, 0x39, 0x76]) },
        { name: 'an object', value: { length: 4 } },
        { name: 'a function', value: (): string => 'Zm9v' },
    ])('rejects $name without coercion', ({ value }) => {
        expect(Reflect.apply(isValidBase64, undefined, [value])).toBe(false);
    });

    it('rejects a missing runtime argument', () => {
        expect(Reflect.apply(isValidBase64, undefined, [])).toBe(false);
    });

    it('does not call conversion hooks on non-string inputs', () => {
        const conversion = vi.fn(() => 'Zm9v');
        const convertible = {
            [Symbol.toPrimitive]: conversion,
            toString: conversion,
            valueOf: conversion,
        };

        expect(Reflect.apply(isValidBase64, undefined, [convertible])).toBe(false);
        expect(conversion).not.toHaveBeenCalled();
    });

    it('exports the validator with its string signature from the package entry point', () => {
        expect(publicIsValidBase64).toBe(isValidBase64);
        expectTypeOf(publicIsValidBase64).toEqualTypeOf<(value: string) => boolean>();
        expect(publicIsValidBase64('Zm9vYg==')).toBe(true);
        expect(publicIsValidBase64('Zm9vYg')).toBe(false);
    });
});

describe('isValidBase64 input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from value',
        (whitespace) => {
            const value = 'Zm9vYmFy';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidBase64(candidate)).toBe(true);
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
        ['Zm9vYmFy'],
        new String('Zm9vYmFy'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string value (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidBase64, undefined, [value])).toBe(false);
    });
});
