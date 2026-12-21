import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import { isValidJson as publicIsValidJson } from '../../../index.ts';
import { isValidJson } from './is-valid-json.validator.ts';

/** Independent oracle from RFC 8259 section 2: ws = space, tab, line feed, carriage return. */
function isJsonWhitespaceCodeUnit(codeUnit: number): boolean {
    return codeUnit === 0x20 || codeUnit === 0x09 || codeUnit === 0x0a || codeUnit === 0x0d;
}

/** Independent oracle from RFC 8259 section 6: the complete number grammar. */
const RFC_8259_NUMBER = /^-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?$/;

/** Characters that may follow a backslash in a JSON string, from RFC 8259 section 7. */
const SINGLE_CHARACTER_ESCAPES = '"\\/bfnrt';

describe('isValidJson', () => {
    it.each([
        { name: 'an empty object', json: '{}' },
        { name: 'an empty array', json: '[]' },
        { name: 'an object with every value type', json: '{"s":"a","n":1,"b":true,"z":null}' },
        { name: 'nested objects and arrays', json: '{"a":[{"b":[[]]},{}],"c":{"d":{}}}' },
        { name: 'an array of mixed values', json: '[1,"two",false,null,{},[]]' },
        { name: 'an empty key', json: '{"":0}' },
        { name: 'a top-level string', json: '"text"' },
        { name: 'an empty top-level string', json: '""' },
        { name: 'a top-level number', json: '42' },
        { name: 'top-level true', json: 'true' },
        { name: 'top-level false', json: 'false' },
        { name: 'top-level null', json: 'null' },
        {
            name: 'whitespace around every token',
            json: ' \t\n\r{ "a" : [ 1 , 2 ] , "b" : null } \t\n\r',
        },
        { name: 'CRLF line endings', json: '{\r\n    "a": 1\r\n}\r\n' },
        { name: 'every single-character escape', json: '"\\" \\\\ \\/ \\b \\f \\n \\r \\t"' },
        { name: 'Unicode escapes in either hex case', json: '"\\u00e9\\u00E9\\uABCD\\uabcd"' },
        { name: 'an escaped surrogate pair', json: '"\\ud83d\\ude00"' },
        { name: 'raw non-ASCII text', json: '{"café":"日本語 😀"}' },
        { name: 'raw line and paragraph separators', json: '"  "' },
        { name: 'a raw DEL character', json: '"\u007f"' },
        { name: 'duplicate keys', json: '{"a":1,"a":2}' },
        { name: 'a __proto__ key', json: '{"__proto__":{"polluted":true}}' },
        { name: 'a JSON-looking string value', json: '"{not: json}"' },
        {
            name: 'a realistic configuration document',
            json: JSON.stringify({ name: 'app', version: '1.0.0', ports: [80, 443], tls: true }),
        },
    ])('accepts $name', ({ json }) => {
        expect(isValidJson(json)).toBe(true);
    });

    it.each([
        { name: 'an empty string', json: '' },
        { name: 'only whitespace', json: ' \t\n\r' },
        { name: 'a line comment', json: '// comment\n{}' },
        { name: 'a block comment', json: '{/* comment */}' },
        { name: 'a trailing comma in an object', json: '{"a":1,}' },
        { name: 'a trailing comma in an array', json: '[1,]' },
        { name: 'a leading comma', json: '[,1]' },
        { name: 'consecutive commas', json: '[1,,2]' },
        { name: 'single-quoted strings', json: "['a']" },
        { name: 'a single-quoted key', json: "{'a':1}" },
        { name: 'an unquoted key', json: '{a:1}' },
        { name: 'a numeric key', json: '{1:1}' },
        { name: 'a missing colon', json: '{"a" 1}' },
        { name: 'a missing value', json: '{"a":}' },
        { name: 'a missing comma', json: '[1 2]' },
        { name: 'a key without a value', json: '{"a"}' },
        { name: 'NaN', json: 'NaN' },
        { name: 'Infinity', json: 'Infinity' },
        { name: 'negative Infinity', json: '-Infinity' },
        { name: 'undefined', json: 'undefined' },
        { name: 'capitalized True', json: 'True' },
        { name: 'uppercase NULL', json: 'NULL' },
        { name: 'a truncated literal', json: 'nul' },
        { name: 'an unterminated string', json: '"abc' },
        { name: 'an unterminated object', json: '{"a":1' },
        { name: 'an unterminated array', json: '[1,2' },
        { name: 'an unopened object', json: '"a":1}' },
        { name: 'mismatched brackets', json: '[1}' },
        { name: 'an extra closing bracket', json: '[1]]' },
        { name: 'two top-level arrays', json: '[1] [2]' },
        { name: 'two top-level objects', json: '{}{}' },
        { name: 'two top-level numbers', json: '1 2' },
        { name: 'trailing text', json: '{} x' },
        { name: 'an invalid escape', json: '"\\x41"' },
        { name: 'an escaped single quote', json: '"\\\'"' },
        { name: 'a short Unicode escape', json: '"\\u00e"' },
        { name: 'a non-hex Unicode escape', json: '"\\u00g0"' },
        { name: 'a braced Unicode escape', json: '"\\u{1F600}"' },
        { name: 'a lone backslash at the end of a string', json: '"\\"' },
        { name: 'a raw tab in a string', json: '"a\tb"' },
        { name: 'a raw line feed in a string', json: '"a\nb"' },
        { name: 'a raw NUL in a string', json: '"a\0b"' },
        { name: 'a JavaScript function', json: '{"a":function(){}}' },
        { name: 'a JavaScript template literal', json: '`text`' },
        { name: 'a hexadecimal number', json: '0x1F' },
        { name: 'a numeric separator', json: '1_000' },
        { name: 'an Arabic-Indic digit', json: '١' },
        { name: 'a fullwidth digit', json: '１' },
    ])('rejects $name', ({ json }) => {
        expect(isValidJson(json)).toBe(false);
    });

    it('agrees with the RFC 8259 number grammar for combinations of number parts', () => {
        const signs = ['', '-', '+', '--'];
        const integerParts = ['', '0', '00', '01', '1', '10', '123', '٣'];
        const fractionParts = ['', '.', '.0', '.5', '.05', '..5', '.e'];
        const exponentParts = ['', 'e', 'E', 'e1', 'E1', 'e+1', 'E-1', 'e+', 'e01', 'e1.5', 'ee1'];
        let accepted = 0;

        for (const sign of signs) {
            for (const integerPart of integerParts) {
                for (const fractionPart of fractionParts) {
                    for (const exponentPart of exponentParts) {
                        const number = `${sign}${integerPart}${fractionPart}${exponentPart}`;
                        const expected = RFC_8259_NUMBER.test(number);

                        expect(isValidJson(number), number).toBe(expected);
                        // Not an array: [] would be valid for an empty number.
                        expect(isValidJson(`{"n":${number}}`), number).toBe(expected);
                        if (expected) accepted++;
                    }
                }
            }
        }

        // Guards the oracle itself: both outcomes must occur in meaningful numbers.
        expect(accepted).toBeGreaterThan(50);
    });

    it.each([
        { name: 'negative zero', json: '-0' },
        { name: 'an integer beyond safe precision', json: '12345678901234567890123' },
        { name: 'a number that overflows a double', json: '1e400' },
        { name: 'a number that underflows to zero', json: '1e-400' },
        { name: 'a long fraction', json: `0.${'1'.repeat(1_000)}` },
    ])('accepts $name because the grammar has no numeric range', ({ json }) => {
        expect(isValidJson(json)).toBe(true);
    });

    it('trims ECMAScript whitespace around text and permits only JSON whitespace inside', () => {
        for (let codeUnit = 0; codeUnit <= 0xffff; codeUnit++) {
            const character = String.fromCharCode(codeUnit);
            const expected = isJsonWhitespaceCodeUnit(codeUnit);
            const label = `U+${codeUnit.toString(16).padStart(4, '0')}`;

            // A literal is used because characters such as - or 0 would extend a number.
            const outerWhitespace =
                expected ||
                [
                    0x0b, 0x0c, 0x00a0, 0x1680, 0x2000, 0x2001, 0x2002, 0x2003, 0x2004, 0x2005,
                    0x2006, 0x2007, 0x2008, 0x2009, 0x200a, 0x2028, 0x2029, 0x202f, 0x205f, 0x3000,
                    0xfeff,
                ].includes(codeUnit);
            for (const [json, accepted] of [
                [`${character}null`, outerWhitespace],
                [`null${character}`, outerWhitespace],
                [`[${character}null]`, expected],
            ] as const) {
                if (isValidJson(json) !== accepted) {
                    expect.fail(`${label} in ${JSON.stringify(json)}`);
                }
            }
        }
    });

    it('requires control characters in strings to be escaped and permits every other code unit raw', () => {
        for (let codeUnit = 0; codeUnit <= 0xffff; codeUnit++) {
            const character = String.fromCharCode(codeUnit);
            // RFC 8259 section 7: unescaped = %x20-21 / %x23-5B / %x5D-10FFFF.
            const expected = codeUnit >= 0x20 && codeUnit !== 0x22 && codeUnit !== 0x5c;

            // x follows because a backslash before it forms the invalid escape \x.
            if (isValidJson(`"x${character}x"`) !== expected) {
                expect.fail(`raw U+${codeUnit.toString(16).padStart(4, '0')}`);
            }
        }

        for (let codeUnit = 0; codeUnit <= 0x1f; codeUnit++) {
            const escape = `\\u${codeUnit.toString(16).padStart(4, '0')}`;

            expect(isValidJson(`"${escape}"`), escape).toBe(true);
        }
    });

    it('accepts exactly the eight single-character escapes among ASCII characters', () => {
        for (let codeUnit = 0; codeUnit <= 0x7f; codeUnit++) {
            const character = String.fromCharCode(codeUnit);
            const expected = SINGLE_CHARACTER_ESCAPES.includes(character);

            expect(isValidJson(`"\\${character}"`), `backslash U+${codeUnit.toString(16)}`).toBe(
                expected
            );
        }
    });

    it('accepts lone surrogates, raw or escaped, because the grammar permits them', () => {
        expect(isValidJson('"\\ud800"')).toBe(true);
        expect(isValidJson('"\\udfff"')).toBe(true);
        expect(isValidJson('"\ud800"')).toBe(true);
        expect(isValidJson('{"\udc00":1}')).toBe(true);
    });

    it('accepts deeply nested values without exhausting the stack', () => {
        const depth = 100_000;

        expect(isValidJson(`${'['.repeat(depth)}${']'.repeat(depth)}`)).toBe(true);
        expect(isValidJson(`${'{"a":'.repeat(depth)}1${'}'.repeat(depth)}`)).toBe(true);
        expect(isValidJson(`${'['.repeat(depth)}${']'.repeat(depth - 1)}`)).toBe(false);
    });

    it('accepts a large document and rejects it after a one-character corruption', () => {
        const items = Array.from({ length: 20_000 }, (_, index) => ({
            id: index,
            name: `item${index}`,
        }));
        const json = JSON.stringify({ items });

        expect(json.length).toBeGreaterThan(500_000);
        expect(isValidJson(json)).toBe(true);
        expect(isValidJson(json.slice(0, -1))).toBe(false);
        expect(isValidJson(`${json.slice(0, -1)},}`)).toBe(false);
    });

    it('does not pollute prototypes through __proto__ keys', () => {
        expect(isValidJson('{"__proto__":{"polluted":true}}')).toBe(true);
        expect(Object.prototype).not.toHaveProperty('polluted');
        expect(({} as Record<string, unknown>)['polluted']).toBeUndefined();
    });

    it.each<{ name: string; value: unknown }>([
        { name: 'a number', value: 123 },
        { name: 'zero', value: 0 },
        { name: 'negative zero', value: -0 },
        { name: 'NaN', value: NaN },
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'true', value: true },
        { name: 'false', value: false },
        { name: 'a bigint', value: 1n },
        { name: 'a symbol', value: Symbol('{}') },
        { name: 'a boxed string', value: new String('{}') },
        { name: 'an array of JSON text', value: ['1'] },
        { name: 'an empty array', value: [] },
        { name: 'an already-parsed object', value: { a: 1 } },
        { name: 'a function', value: (): string => '{}' },
    ])('rejects $name without coercion', ({ value }) => {
        expect(Reflect.apply(isValidJson, undefined, [value])).toBe(false);
    });

    it('rejects a missing runtime argument', () => {
        expect(Reflect.apply(isValidJson, undefined, [])).toBe(false);
    });

    it('does not call conversion hooks on non-string inputs', () => {
        const conversion = vi.fn(() => '[1]');
        const convertible = {
            [Symbol.toPrimitive]: conversion,
            toString: conversion,
            valueOf: conversion,
        };

        expect(Reflect.apply(isValidJson, undefined, [convertible])).toBe(false);
        expect(conversion).not.toHaveBeenCalled();
    });

    it('exports the validator with its string signature from the package entry point', () => {
        expect(publicIsValidJson).toBe(isValidJson);
        expectTypeOf(publicIsValidJson).toEqualTypeOf<(value: string) => boolean>();
        expect(publicIsValidJson('{"a":[1,2]}')).toBe(true);
        expect(publicIsValidJson('{a:[1,2]}')).toBe(false);
    });
});

describe('isValidJson input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from value',
        (whitespace) => {
            const value = '{"name": "Alice", "tags": ["admin"]}';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidJson(candidate)).toBe(true);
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
        ['{"name": "Alice", "tags": ["admin"]}'],
        new String('{"name": "Alice", "tags": ["admin"]}'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string value (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidJson, undefined, [value])).toBe(false);
    });
});
