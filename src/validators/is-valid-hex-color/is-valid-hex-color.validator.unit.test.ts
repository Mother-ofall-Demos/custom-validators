import { describe, expect, expectTypeOf, it } from 'vitest';
import { isValidHexColor } from './is-valid-hex-color.validator.ts';

type RuntimeHexColorCase = { name: string; value: unknown };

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
        { name: 'a zero-width space', character: '\u200b' },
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

describe('isValidHexColor input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from hexColor',
        (whitespace) => {
            const value = '#f00';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidHexColor(candidate)).toBe(true);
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
        ['#f00'],
        new String('#f00'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string hexColor (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidHexColor, undefined, [value])).toBe(false);
    });
});
