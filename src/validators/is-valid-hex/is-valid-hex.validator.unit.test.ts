import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import { isValidHex as publicIsValidHex, type HexOptions } from '../../../index.ts';
import { isValidHex } from './is-valid-hex.validator.ts';

describe('isValidHex', () => {
    it.each(['0', '0000', 'f', '000aF', '0123456789abcdefABCDEF', '0b1010'])(
        'accepts bare ASCII hexadecimal digits in %s',
        (value) => {
            expect(isValidHex(value)).toBe(true);
        }
    );

    it.each([
        ['an empty string', ''],
        ['a non-hexadecimal letter', 'ag'],
        ['a leading plus sign', '+af'],
        ['a leading minus sign', '-af'],
        ['a hash prefix', '#af'],
        ['a separator', 'af_01'],
        ['embedded whitespace', 'a f'],
        ['a fullwidth letter', 'ａf'],
        ['a non-ASCII digit', '٠f'],
        ['a lone surrogate', 'af\ud800'],
    ])('rejects %s', (_name, value) => {
        expect(isValidHex(value)).toBe(false);
        expect(isValidHex(`0x${value}`, { prefix: 'optional' })).toBe(false);
    });

    it.each<{
        prefix: NonNullable<HexOptions['prefix']>;
        acceptsBare: boolean;
        acceptsPrefixed: boolean;
    }>([
        { prefix: 'forbidden', acceptsBare: true, acceptsPrefixed: false },
        { prefix: 'optional', acceptsBare: true, acceptsPrefixed: true },
        { prefix: 'required', acceptsBare: false, acceptsPrefixed: true },
    ])('enforces the $prefix prefix policy', ({ prefix, acceptsBare, acceptsPrefixed }) => {
        expect(isValidHex('0aF', { prefix })).toBe(acceptsBare);
        for (const value of ['0x0aF', '0X0aF']) {
            expect(isValidHex(value, { prefix })).toBe(acceptsPrefixed);
        }
        for (const value of ['', '0x', '0X', '00xaf', '0x0Xaf', '0X0xaf', '0xaf0x']) {
            expect(isValidHex(value, { prefix })).toBe(false);
        }
    });

    it('uses the defaults for omitted or undefined options and fields', () => {
        const options = { minLength: undefined, maxLength: undefined, prefix: undefined };

        for (const defaults of [undefined, {}, options]) {
            expect(isValidHex('f', defaults)).toBe(true);
            expect(isValidHex('0xf', defaults)).toBe(false);
        }
    });

    it('counts only digits toward the inclusive bounds', () => {
        const options = { minLength: 2, maxLength: 4, prefix: 'optional' } as const;

        for (const prefix of ['', '0x', '0X']) {
            expect(isValidHex(`${prefix}f`, options)).toBe(false);
            expect(isValidHex(`${prefix}0f`, options)).toBe(true);
            expect(isValidHex(`${prefix}00f`, options)).toBe(true);
            expect(isValidHex(`${prefix}000f`, options)).toBe(true);
            expect(isValidHex(`${prefix}0000f`, options)).toBe(false);
        }
    });

    it('supports exact lengths and rejects reversed bounds', () => {
        const options = Object.freeze({ minLength: 2, maxLength: 2, prefix: 'required' });

        expect(isValidHex('0x00', options)).toBe(true);
        expect(isValidHex('0x0', options)).toBe(false);
        expect(isValidHex('0x000', options)).toBe(false);
        expect(isValidHex('000', { minLength: 4, maxLength: 2 })).toBe(false);
    });

    it('accepts long sequences without a maximum and checks every digit', () => {
        const digits = '00aF'.repeat(250_000);

        expect(isValidHex(digits)).toBe(true);
        expect(isValidHex(`0X${digits}`, { prefix: 'required', maxLength: Infinity })).toBe(true);
        expect(isValidHex(`${digits}g`)).toBe(false);
        expect(isValidHex(digits, { maxLength: Number.MAX_SAFE_INTEGER })).toBe(true);
        expect(isValidHex(digits, { minLength: Number.MAX_SAFE_INTEGER })).toBe(false);
    });

    it.each([
        ['an empty range below one digit', { maxLength: 0 }],
        ['a negative maximum', { maxLength: -1 }],
        ['a fractional maximum', { maxLength: 4.5 }],
        ['an unsafe maximum', { maxLength: Number.MAX_SAFE_INTEGER + 1 }],
        ['a negative infinite maximum', { maxLength: -Infinity }],
        ['a zero minimum', { minLength: 0 }],
        ['a negative minimum', { minLength: -1 }],
        ['a fractional minimum', { minLength: 1.5 }],
        ['an unsafe minimum', { minLength: Number.MAX_SAFE_INTEGER + 1 }],
        ['an infinite minimum', { minLength: Infinity }],
        ['a NaN minimum', { minLength: NaN }],
        ['a string minimum', { minLength: '2' }],
        ['a string maximum', { maxLength: '4' }],
        ['a null maximum', { maxLength: null }],
        ['a null prefix policy', { prefix: null }],
        ['a boolean prefix policy', { prefix: false }],
        ['an unknown prefix policy', { prefix: 'sometimes' }],
        ['an inherited property name as the prefix policy', { prefix: 'toString' }],
        ['null options', null],
        ['array options', []],
        ['non-object options', 'optional'],
    ])('rejects %s', (_name, options) => {
        expect(Reflect.apply(isValidHex, undefined, ['00af', options])).toBe(false);
    });

    it.each([
        ['undefined', undefined],
        ['null', null],
        ['a number', 255],
        ['a bigint', 255n],
        ['a boolean', true],
        ['a symbol', Symbol('ff')],
        ['an array', ['ff']],
        ['a boxed string', new String('ff')],
    ])('rejects %s as the runtime input', (_name, value) => {
        expect(Reflect.apply(isValidHex, undefined, [value])).toBe(false);
    });

    it('does not coerce values or option fields', () => {
        const convert = vi.fn(() => 'ff');
        const convertible = { [Symbol.toPrimitive]: convert };

        expect(Reflect.apply(isValidHex, undefined, [convertible])).toBe(false);
        for (const field of ['minLength', 'maxLength', 'prefix']) {
            expect(Reflect.apply(isValidHex, undefined, ['ff', { [field]: convertible }])).toBe(
                false
            );
        }
        expect(convert).not.toHaveBeenCalled();
    });

    it('propagates errors from option getters', () => {
        const error = new Error('Cannot read prefix policy');
        const options: HexOptions = {
            get prefix(): never {
                throw error;
            },
        };

        expect(() => isValidHex('ff', options)).toThrow(error);
    });

    it('exports the validator and its options type from the package entry point', () => {
        expect(publicIsValidHex).toBe(isValidHex);
        expectTypeOf(publicIsValidHex).toEqualTypeOf<
            (value: string, options?: HexOptions) => boolean
        >();
        expectTypeOf<HexOptions>().toEqualTypeOf<{
            readonly minLength?: number;
            readonly maxLength?: number;
            readonly prefix?: 'forbidden' | 'optional' | 'required';
        }>();
        expect(publicIsValidHex('0Xff', { prefix: 'required', maxLength: 2 })).toBe(true);
        expect(publicIsValidHex('0Xff')).toBe(false);
    });
});

describe('isValidHex input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from value',
        (whitespace) => {
            const value = '00aF';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidHex(candidate)).toBe(true);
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
        ['00aF'],
        new String('00aF'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string value (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidHex, undefined, [value])).toBe(false);
    });
});
