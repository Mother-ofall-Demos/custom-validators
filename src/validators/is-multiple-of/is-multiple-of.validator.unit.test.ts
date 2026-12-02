import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import { isMultipleOf as publicIsMultipleOf } from '../../../index.ts';
import { isMultipleOf } from './is-multiple-of.validator.ts';

describe('isMultipleOf', () => {
    it.each([
        { value: 6, multiple: 3, expected: true },
        { value: -6, multiple: 3, expected: true },
        { value: 6, multiple: -3, expected: true },
        { value: -6, multiple: -3, expected: true },
        { value: 7, multiple: 3, expected: false },
        { value: -7, multiple: 3, expected: false },
        { value: 7, multiple: -3, expected: false },
        { value: 1, multiple: 2, expected: false },
        { value: Number.MAX_SAFE_INTEGER, multiple: 1, expected: true },
        { value: Number.MAX_SAFE_INTEGER, multiple: 2, expected: false },
        { value: Number.MIN_SAFE_INTEGER, multiple: -1, expected: true },
        { value: Number.MIN_SAFE_INTEGER, multiple: 2, expected: false },
        { value: 2 ** 53, multiple: 2, expected: true },
    ])(
        'returns $expected for $value as a multiple of $multiple',
        ({ value, multiple, expected }) => {
            expect(isMultipleOf(value, multiple)).toBe(expected);
        }
    );

    it.each([1, -1, 0.1, -0.1, Number.MIN_VALUE, -Number.MIN_VALUE, Number.MAX_VALUE])(
        'accepts both signs of zero with the finite nonzero divisor %s',
        (multiple) => {
            expect(isMultipleOf(0, multiple)).toBe(true);
            expect(isMultipleOf(-0, multiple)).toBe(true);
        }
    );

    it.each([
        { value: 0.3, multiple: 0.1, expected: true },
        { value: -0.3, multiple: 0.1, expected: true },
        { value: 0.3, multiple: -0.1, expected: true },
        { value: -0.3, multiple: -0.1, expected: true },
        { value: 1, multiple: 0.1, expected: true },
        { value: 1.25, multiple: 0.25, expected: true },
        { value: 0.25, multiple: 1.25, expected: false },
        { value: 0.31, multiple: 0.1, expected: false },
        { value: 0.1 + 0.2, multiple: 0.1, expected: false },
        { value: 0.3 - Number.EPSILON, multiple: 0.1, expected: false },
        { value: 0.3 + Number.EPSILON, multiple: 0.1, expected: false },
        { value: 1 + Number.EPSILON, multiple: 1, expected: false },
        { value: 1 - Number.EPSILON, multiple: 1, expected: false },
        { value: 0.07, multiple: 0.01, expected: true },
        { value: 1e-7, multiple: 2.5e-8, expected: true },
        { value: 1.25e-7, multiple: 2.5e-8, expected: true },
        { value: 1e-7, multiple: 3e-8, expected: false },
        { value: 1.25e21, multiple: 2.5e20, expected: true },
        { value: 1e21, multiple: 3e20, expected: false },
        { value: Number.MIN_VALUE, multiple: Number.MIN_VALUE, expected: true },
        { value: 1e-323, multiple: Number.MIN_VALUE, expected: true },
        { value: Number.MIN_VALUE, multiple: 1e-323, expected: false },
        { value: Number.MAX_VALUE, multiple: Number.MAX_VALUE, expected: true },
        { value: Number.MAX_VALUE, multiple: Number.MIN_VALUE, expected: true },
        { value: Number.MIN_VALUE, multiple: Number.MAX_VALUE, expected: false },
        { value: 1e308, multiple: 1e-308, expected: true },
        { value: 1e-308, multiple: 1e308, expected: false },
        { value: Number.MAX_VALUE, multiple: 1e308, expected: false },
        { value: 1000000000000000100, multiple: 100, expected: true },
        { value: 1000000000000000100, multiple: 16, expected: false },
    ])(
        'uses exact decimal divisibility for ($value, $multiple): $expected',
        ({ value, multiple, expected }) => {
            expect(isMultipleOf(value, multiple)).toBe(expected);
        }
    );

    it('agrees with an independent integer oracle for decimal thousandths and hundredths', () => {
        for (const valueUnits of [-999, -125, -30, -1, 0, 1, 30, 125, 999]) {
            for (const divisorUnits of [-100, -25, -10, -3, -1, 1, 3, 10, 25, 100]) {
                const expected = BigInt(valueUnits) % (BigInt(divisorUnits) * 10n) === 0n;

                expect(isMultipleOf(valueUnits / 1000, divisorUnits / 100)).toBe(expected);
            }
        }
    });

    it.each([0, -0, 1, -1, 0.3, Number.MIN_VALUE, Number.MAX_VALUE])(
        'rejects both signs of a zero divisor for %s, including zero divided by zero',
        (value) => {
            expect(isMultipleOf(value, 0)).toBe(false);
            expect(isMultipleOf(value, -0)).toBe(false);
        }
    );

    it.each([NaN, Infinity, -Infinity])(
        'rejects non-finite argument %s in either position',
        (value) => {
            expect(isMultipleOf(value, 1)).toBe(false);
            expect(isMultipleOf(1, value)).toBe(false);
            expect(isMultipleOf(0, value)).toBe(false);
            expect(isMultipleOf(-0, value)).toBe(false);
            expect(isMultipleOf(value, value)).toBe(false);
        }
    );

    it.each([
        { name: 'a numeric string', value: '6' },
        { name: 'an empty string', value: '' },
        { name: 'a whitespace string', value: ' ' },
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'true', value: true },
        { name: 'false', value: false },
        { name: 'a bigint', value: 6n },
        { name: 'a symbol', value: Symbol('6') },
        { name: 'a boxed number', value: new Number(6) },
        { name: 'an array', value: [6] },
        { name: 'an empty array', value: [] },
        { name: 'an object', value: {} },
        { name: 'a function', value: (): number => 6 },
    ])('rejects $name in either argument without coercion', ({ value }) => {
        expect(Reflect.apply(isMultipleOf, undefined, [value, 1])).toBe(false);
        expect(Reflect.apply(isMultipleOf, undefined, [0, value])).toBe(false);
    });

    it('rejects missing runtime arguments', () => {
        expect(Reflect.apply(isMultipleOf, undefined, [])).toBe(false);
        expect(Reflect.apply(isMultipleOf, undefined, [6])).toBe(false);
    });

    it('does not invoke conversion hooks on unsupported runtime inputs', () => {
        const conversion = vi.fn(() => {
            throw new Error('Unexpected numeric conversion');
        });
        const value = { [Symbol.toPrimitive]: conversion };

        expect(Reflect.apply(isMultipleOf, undefined, [value, 1])).toBe(false);
        expect(Reflect.apply(isMultipleOf, undefined, [0, value])).toBe(false);
        expect(conversion).not.toHaveBeenCalled();
    });

    it('exports the validator with its number signature from the package entry point', () => {
        expect(publicIsMultipleOf).toBe(isMultipleOf);
        expectTypeOf(publicIsMultipleOf).toEqualTypeOf<
            (value: number, multiple: number) => boolean
        >();
        expect(publicIsMultipleOf(0.3, 0.1)).toBe(true);
        expect(publicIsMultipleOf(0, 0)).toBe(false);
    });
});
