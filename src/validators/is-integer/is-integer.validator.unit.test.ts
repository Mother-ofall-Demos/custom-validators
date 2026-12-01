import { describe, expect, expectTypeOf, it } from 'vitest';
import { isInteger } from './is-integer.validator.ts';

describe('isInteger', () => {
    it.each([
        { name: 'zero', value: 0 },
        { name: 'negative zero', value: -0 },
        { name: 'a positive integer', value: 42 },
        { name: 'a negative integer', value: -7 },
        { name: 'an integer written with a decimal point', value: 3.0 },
        { name: 'the largest safe integer', value: Number.MAX_SAFE_INTEGER },
        { name: 'the smallest safe integer', value: Number.MIN_SAFE_INTEGER },
        { name: 'an integer outside the safe range', value: Number.MAX_SAFE_INTEGER + 1 },
        { name: 'the largest finite number', value: Number.MAX_VALUE },
    ])('accepts $name', ({ value }) => {
        expect(isInteger(value)).toBe(true);
    });

    it.each([
        { name: 'a positive fraction', value: 3.14 },
        { name: 'a negative fraction', value: -1.5 },
        { name: 'the smallest positive number', value: Number.MIN_VALUE },
        { name: 'a number just above an integer', value: 1 + Number.EPSILON },
        { name: 'NaN', value: Number.NaN },
        { name: 'positive infinity', value: Number.POSITIVE_INFINITY },
        { name: 'negative infinity', value: Number.NEGATIVE_INFINITY },
    ])('rejects $name', ({ value }) => {
        expect(isInteger(value)).toBe(false);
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
        {
            name: 'an object that throws when coerced',
            value: {
                [Symbol.toPrimitive]() {
                    throw new Error('Input must not be coerced');
                },
            },
        },
    ])('rejects $name without coercion', ({ value }) => {
        expect(isInteger(value)).toBe(false);
    });

    it('accepts unknown inputs and returns a boolean without unsafe narrowing', () => {
        expectTypeOf(isInteger).toEqualTypeOf<(value: unknown) => boolean>();
        const value: number | string = 3.14;

        if (isInteger(value)) {
            throw new Error('Expected a fraction to be rejected');
        }

        expectTypeOf(value).toEqualTypeOf<number>();
        expect(value.toFixed(2)).toBe('3.14');
    });
});
