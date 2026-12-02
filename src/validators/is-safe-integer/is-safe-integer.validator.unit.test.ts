import { describe, expect, expectTypeOf, it } from 'vitest';
import { isSafeInteger as publicIsSafeInteger } from '../../../index.ts';
import { isSafeInteger } from './is-safe-integer.validator.ts';

describe('isSafeInteger', () => {
    it.each([
        { name: 'zero', value: 0 },
        { name: 'negative zero', value: -0 },
        { name: 'a positive integer', value: 42 },
        { name: 'a negative integer', value: -7 },
        { name: 'an integer written with a decimal point', value: 3.0 },
        { name: 'the largest safe integer', value: 9007199254740991 },
        { name: 'the integer just below the upper boundary', value: 9007199254740990 },
        { name: 'the smallest safe integer', value: -9007199254740991 },
        { name: 'the integer just above the lower boundary', value: -9007199254740990 },
    ])('accepts $name', ({ value }) => {
        expect(isSafeInteger(value)).toBe(true);
    });

    it.each([
        { name: 'the first integer above the safe range', value: 9007199254740992 },
        { name: 'the first integer below the safe range', value: -9007199254740992 },
        { name: 'a larger exactly representable unsafe integer', value: 9007199254740994 },
        { name: 'a smaller exactly representable unsafe integer', value: -9007199254740994 },
        { name: 'the largest finite number', value: Number.MAX_VALUE },
        { name: 'the smallest finite number', value: -Number.MAX_VALUE },
        { name: 'a positive fraction', value: 3.14 },
        { name: 'a negative fraction', value: -1.5 },
        { name: 'the smallest positive number', value: Number.MIN_VALUE },
        { name: 'a number just above an integer', value: 1 + Number.EPSILON },
        { name: 'NaN', value: Number.NaN },
        { name: 'positive infinity', value: Number.POSITIVE_INFINITY },
        { name: 'negative infinity', value: Number.NEGATIVE_INFINITY },
    ])('rejects $name', ({ value }) => {
        expect(isSafeInteger(value)).toBe(false);
    });

    it.each([
        { name: 'an integer string', value: '42' },
        { name: 'an empty string', value: '' },
        { name: 'a whitespace string', value: ' ' },
        { name: 'true', value: true },
        { name: 'false', value: false },
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'an empty array', value: [] },
        { name: 'an array containing an integer', value: [42] },
        { name: 'an object', value: {} },
        { name: 'a boxed number', value: new Number(42) },
        { name: 'a bigint', value: 42n },
        { name: 'a symbol', value: Symbol('42') },
        { name: 'a function', value: () => 42 },
        { name: 'a Date', value: new Date(0) },
        {
            name: 'an object that throws when coerced',
            value: {
                [Symbol.toPrimitive]() {
                    throw new Error('Input must not be coerced');
                },
            },
        },
    ])('rejects $name without coercion', ({ value }) => {
        expect(isSafeInteger(value)).toBe(false);
    });

    it('checks the represented value after floating-point rounding', () => {
        const rounded = 1 + Number.EPSILON / 2;

        expect(rounded).toBe(1);
        expect(isSafeInteger(rounded)).toBe(true);
    });

    it('returns a boolean without narrowing a rejected number', () => {
        expectTypeOf(isSafeInteger).toEqualTypeOf<(value: unknown) => boolean>();
        const value: number | string = Number.MAX_SAFE_INTEGER + 1;

        if (isSafeInteger(value)) {
            throw new Error('Expected an unsafe integer to be rejected');
        }

        expectTypeOf(value).toEqualTypeOf<number>();
        expect(value.toFixed(0)).toBe('9007199254740992');
    });

    it('exports the validator from the package entry point', () => {
        expect(publicIsSafeInteger).toBe(isSafeInteger);
        expectTypeOf(publicIsSafeInteger).toEqualTypeOf<(value: unknown) => boolean>();
        expect(publicIsSafeInteger(Number.MAX_SAFE_INTEGER)).toBe(true);
        expect(publicIsSafeInteger(Number.MIN_SAFE_INTEGER - 1)).toBe(false);
    });
});
