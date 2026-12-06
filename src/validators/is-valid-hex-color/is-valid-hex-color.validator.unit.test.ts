import { describe, expect, expectTypeOf, it } from 'vitest';
import { isValidHexColor } from './is-valid-hex-color.validator.ts';

type RuntimeHexColorCase = { name: string; value: unknown };
type ThrowingHexColorCase = { name: string; createInput: (error: Error) => unknown };

const HEX_COLOR = '#aBc123';

describe('isValidHexColor', () => {
    it.each([
        '#f00',
        '#FF0000',
        HEX_COLOR,
        '#000',
        '#000000',
        '#fff',
        '#FFFFFF',
        '#AbC',
        '#012',
        '#012345',
        '#abcdef',
        '#123456',
    ])('accepts the supported hexadecimal format %s', (hexColor) => {
        expect(isValidHexColor(hexColor)).toBe(true);
    });

    it.each([3, 6])(
        'accepts every ASCII hexadecimal character in every %i-digit position',
        (length) => {
            const digits = '0'.repeat(length);
            for (const character of '0123456789abcdefABCDEF') {
                for (let position = 0; position < length; position++) {
                    const candidate =
                        '#' + digits.slice(0, position) + character + digits.slice(position + 1);
                    expect(isValidHexColor(candidate), candidate).toBe(true);
                }
            }
        }
    );

    it.each([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 1000])(
        'requires three or six hexadecimal digits for a payload of length %i',
        (length) => {
            expect(isValidHexColor('#' + 'a'.repeat(length))).toBe(length === 3 || length === 6);
        }
    );

    it.each([
        '',
        '#',
        'fff',
        'ff0000',
        '0xff0000',
        '#0xff0000',
        '##fff',
        '#ffff',
        '#11223344',
        'red',
        'transparent',
        'rgb(255, 0, 0)',
        'rgba(255, 0, 0, 1)',
        'hsl(0, 100%, 50%)',
        'color:#fff',
        '#fff;',
        '#123456#abcdef',
        '＃fff',
    ])('rejects unsupported notation in %j', (hexColor) => {
        expect(isValidHexColor(hexColor)).toBe(false);
    });

    it.each([
        { name: 'a lowercase non-hexadecimal letter', character: 'g' },
        { name: 'an uppercase non-hexadecimal letter', character: 'G' },
        { name: 'a fullwidth digit', character: '１' },
        { name: 'an Arabic-Indic digit', character: '١' },
        { name: 'a fullwidth letter', character: 'Ｆ' },
        { name: 'a Greek lookalike', character: 'Α' },
        { name: 'a Cyrillic lookalike', character: 'а' },
        { name: 'an underscore', character: '_' },
        { name: 'a plus sign', character: '+' },
        { name: 'a hyphen', character: '-' },
        { name: 'an extra hash', character: '#' },
        { name: 'an emoji', character: '😀' },
        { name: 'a lone surrogate', character: '\ud800' },
    ])('rejects $name at every hexadecimal position', ({ character }) => {
        for (const digits of ['000', '000000']) {
            for (let position = 0; position < digits.length; position++) {
                const candidate =
                    '#' + digits.slice(0, position) + character + digits.slice(position + 1);
                expect(isValidHexColor(candidate), JSON.stringify(candidate)).toBe(false);
            }
        }
    });

    it.each([
        { name: 'an ASCII space', character: ' ' },
        { name: 'a tab', character: '\t' },
        { name: 'a newline', character: '\n' },
        { name: 'a carriage return', character: '\r' },
        { name: 'CRLF', character: '\r\n' },
        { name: 'a vertical tab', character: '\v' },
        { name: 'a form feed', character: '\f' },
        { name: 'a nonbreaking space', character: '\u00a0' },
        { name: 'a zero-width space', character: '\u200b' },
        { name: 'a Unicode line separator', character: '\u2028' },
        { name: 'a Unicode paragraph separator', character: '\u2029' },
        { name: 'a byte-order mark', character: '\ufeff' },
        { name: 'a null character', character: '\0' },
    ])('rejects $name before, after or inside the color without normalization', ({ character }) => {
        for (const hexColor of ['#000', '#000000']) {
            for (const candidate of [
                character + hexColor,
                hexColor + character,
                hexColor.slice(0, 2) + character + hexColor.slice(3),
            ]) {
                expect(isValidHexColor(candidate), JSON.stringify(candidate)).toBe(false);
            }
        }
    });

    it.each<RuntimeHexColorCase>([
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'a number', value: 123456 },
        { name: 'zero', value: 0 },
        { name: 'NaN', value: NaN },
        { name: 'infinity', value: Infinity },
        { name: 'a bigint', value: 123456n },
        { name: 'true', value: true },
        { name: 'false', value: false },
        { name: 'a plain object', value: {} },
        { name: 'an empty array', value: [] },
        { name: 'a multi-element array', value: ['#fff', '#000'] },
        { name: 'a nonmatching boxed string', value: new String('#ggg') },
        { name: 'a nonmatching string-like object', value: { toString: () => 'invalid' } },
    ])('returns false when $name fails the format after runtime string conversion', ({ value }) => {
        expect(Reflect.apply(isValidHexColor, undefined, [value])).toBe(false);
    });

    it.each<RuntimeHexColorCase>([
        { name: 'a boxed string', value: new String(HEX_COLOR) },
        { name: 'a single-element array', value: Object.freeze([HEX_COLOR]) },
        { name: 'a string-like object', value: { toString: () => HEX_COLOR } },
        {
            name: 'an object with primitive conversion',
            value: { [Symbol.toPrimitive]: () => HEX_COLOR },
        },
        {
            name: 'an object falling back to valueOf',
            value: { toString: () => ({}), valueOf: () => HEX_COLOR },
        },
    ])('accepts $name when runtime conversion yields a matching color', ({ value }) => {
        expect(Reflect.apply(isValidHexColor, undefined, [value])).toBe(true);
    });

    it.each<RuntimeHexColorCase>([
        { name: 'a Symbol', value: Symbol('color') },
        { name: 'a boxed Symbol', value: Object(Symbol('color')) },
        { name: 'an object without conversion methods', value: Object.create(null) },
        { name: 'an object converting to a Symbol', value: { toString: () => Symbol('color') } },
        {
            name: 'an object converting to a nonprimitive',
            value: { [Symbol.toPrimitive]: () => ({}) },
        },
    ])('throws TypeError when $name cannot be converted to a string', ({ value }) => {
        expect(() => Reflect.apply(isValidHexColor, undefined, [value])).toThrow(TypeError);
    });

    it.each<ThrowingHexColorCase>([
        {
            name: 'primitive-conversion property access',
            createInput: (error) => ({
                get [Symbol.toPrimitive]() {
                    throw error;
                },
            }),
        },
        {
            name: 'a toString call',
            createInput: (error) => ({
                toString: () => {
                    throw error;
                },
            }),
        },
        {
            name: 'a valueOf fallback',
            createInput: (error) => ({
                toString: () => ({}),
                valueOf: () => {
                    throw error;
                },
            }),
        },
    ])('propagates the original error from $name', ({ createInput }) => {
        const conversionError = new Error('Cannot convert hex color');
        let receivedError: unknown;
        try {
            Reflect.apply(isValidHexColor, undefined, [createInput(conversionError)]);
        } catch (error) {
            receivedError = error;
        }
        expect(receivedError).toBe(conversionError);
    });

    it('accepts a frozen boxed string without changing its spelling', () => {
        const hexColor = Object.freeze(new String(HEX_COLOR));
        expect(Reflect.apply(isValidHexColor, undefined, [hexColor])).toBe(true);
        expect(hexColor.valueOf()).toBe(HEX_COLOR);
    });

    it('returns consistent results across repeated calls', () => {
        for (let call = 0; call < 3; call++) {
            expect(isValidHexColor('#abc')).toBe(true);
            expect(isValidHexColor(HEX_COLOR)).toBe(true);
            expect(isValidHexColor('#abcd')).toBe(false);
            expect(isValidHexColor('')).toBe(false);
        }
    });

    it('has a string parameter and a plain boolean return type', () => {
        expectTypeOf(isValidHexColor).toEqualTypeOf<(hexColor: string) => boolean>();
        expectTypeOf(isValidHexColor(HEX_COLOR)).toEqualTypeOf<boolean>();
    });
});
