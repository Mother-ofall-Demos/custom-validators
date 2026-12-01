import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import {
    isValidPercentage as publicisValidPercentage,
    type PercentOptions,
} from '../../../index.ts';
import { isValidPercentage } from './is-valid-percent.validator.ts';

describe('isValidPercentage', () => {
    it.each([
        { value: -Number.MIN_VALUE, expected: false },
        { value: -1, expected: false },
        { value: 0, expected: true },
        { value: -0, expected: true },
        { value: Number.MIN_VALUE, expected: true },
        { value: 0.5, expected: true },
        { value: 25.5, expected: true },
        { value: 100 - Number.EPSILON * 100, expected: true },
        { value: 100, expected: true },
        { value: 100 + Number.EPSILON * 100, expected: false },
        { value: 101, expected: false },
        { value: Number.MAX_VALUE, expected: false },
        { value: NaN, expected: false },
        { value: Infinity, expected: false },
        { value: -Infinity, expected: false },
    ])('returns $expected for $value with default bounds', ({ value, expected }) => {
        expect(isValidPercentage(value)).toBe(expected);
        expect(isValidPercentage(value, undefined)).toBe(expected);
        expect(isValidPercentage(value, {})).toBe(expected);
        expect(
            isValidPercentage(value, {
                min: undefined,
                max: undefined,
                minInclusive: undefined,
                maxInclusive: undefined,
            })
        ).toBe(expected);
    });

    it.each([
        { minInclusive: true, maxInclusive: true },
        { minInclusive: false, maxInclusive: true },
        { minInclusive: true, maxInclusive: false },
        { minInclusive: false, maxInclusive: false },
    ])(
        'supports minInclusive=$minInclusive and maxInclusive=$maxInclusive independently',
        ({ minInclusive, maxInclusive }) => {
            const options = { min: 10.25, max: 90.75, minInclusive, maxInclusive };
            expect(isValidPercentage(10.24, options)).toBe(false);
            expect(isValidPercentage(10.25, options)).toBe(minInclusive);
            expect(isValidPercentage(10.26, options)).toBe(true);
            expect(isValidPercentage(50, options)).toBe(true);
            expect(isValidPercentage(90.74, options)).toBe(true);
            expect(isValidPercentage(90.75, options)).toBe(maxInclusive);
            expect(isValidPercentage(90.76, options)).toBe(false);

            const singleton = { ...options, min: 25, max: 25 };
            expect(isValidPercentage(25, singleton)).toBe(minInclusive && maxInclusive);
            expect(isValidPercentage(24.99, singleton)).toBe(false);
            expect(isValidPercentage(25.01, singleton)).toBe(false);
        }
    );

    it.each<{ name: string; options: PercentOptions; valid: number[]; invalid: number[] }>([
        {
            name: 'a custom minimum with the default maximum',
            options: { min: 25 },
            valid: [25, 50, 100],
            invalid: [0, 24.99, 100.01],
        },
        {
            name: 'a custom maximum with the default minimum',
            options: { max: 75 },
            valid: [0, 50, 75],
            invalid: [-0.01, 75.01, 100],
        },
        {
            name: 'a 0–1 range without scaling',
            options: { max: 1 },
            valid: [0, 0.5, 1],
            invalid: [-0.01, 1.01, 50],
        },
        {
            name: 'a range containing negative percentages',
            options: { min: -50, max: 50 },
            valid: [-50, -25.5, 0, 50],
            invalid: [-50.01, 50.01],
        },
        {
            name: 'a range entirely below zero',
            options: { min: -200, max: -100 },
            valid: [-200, -150.5, -100],
            invalid: [-200.01, -99.99, 0],
        },
        {
            name: 'a range entirely above 100',
            options: { min: 150, max: 200 },
            valid: [150, 175.5, 200],
            invalid: [100, 149.99, 200.01],
        },
        {
            name: 'an exclusive default minimum',
            options: { minInclusive: false },
            valid: [Number.MIN_VALUE, 50, 100],
            invalid: [-0, 0, -Number.MIN_VALUE],
        },
        {
            name: 'an exclusive default maximum',
            options: { maxInclusive: false },
            valid: [0, 50, 99.99],
            invalid: [100, 100.01],
        },
    ])('supports $name', ({ options, valid, invalid }) => {
        for (const value of valid) expect(isValidPercentage(value, options)).toBe(true);
        for (const value of invalid) expect(isValidPercentage(value, options)).toBe(false);
    });

    it('compares represented numbers without rounding, tolerance, or a safe-integer restriction', () => {
        expect(isValidPercentage(0.3, { max: 0.3 })).toBe(true);
        expect(isValidPercentage(0.1 + 0.2, { max: 0.3 })).toBe(false);
        const options = { min: -Number.MAX_VALUE, max: Number.MAX_VALUE };
        expect(isValidPercentage(Number.MAX_VALUE, options)).toBe(true);
        expect(isValidPercentage(-Number.MAX_VALUE, options)).toBe(true);
        expect(isValidPercentage(Number.MAX_SAFE_INTEGER + 1, options)).toBe(true);
        expect(isValidPercentage(Infinity, options)).toBe(false);
        expect(isValidPercentage(-Infinity, options)).toBe(false);
    });

    it.each([
        { min: 101 },
        { max: -1 },
        { min: 75, max: 25 },
        { min: NaN },
        { max: NaN },
        { min: Infinity },
        { max: Infinity },
        { min: -Infinity },
        { max: -Infinity },
    ])('rejects invalid bounds %j', (options) => {
        expect(isValidPercentage(50, options)).toBe(false);
    });

    it.each<{ name: string; value: unknown }>([
        { name: 'a numeric string', value: '50' },
        { name: 'a percent string', value: '50%' },
        { name: 'a string with whitespace', value: ' 50 ' },
        { name: 'an empty string', value: '' },
        { name: 'a Unicode numeric string', value: '５０' },
        { name: 'null', value: null },
        { name: 'a bigint', value: 50n },
        { name: 'a boolean', value: true },
        { name: 'a symbol', value: Symbol('percent') },
        { name: 'a plain object', value: {} },
        { name: 'an array', value: [50] },
        { name: 'a boxed number', value: new Number(50) },
        { name: 'a function', value: (): number => 50 },
    ])('rejects $name as a runtime value without coercion', ({ value }) => {
        expect(Reflect.apply(isValidPercentage, undefined, [value])).toBe(false);
    });

    it.each([
        null,
        true,
        false,
        0,
        50,
        NaN,
        Infinity,
        '50',
        '',
        [],
        [50],
        Symbol('options'),
        50n,
        (): number => 50,
    ])('rejects non-object or array runtime options %s', (options) => {
        expect(Reflect.apply(isValidPercentage, undefined, [50, options])).toBe(false);
    });

    it('rejects a missing runtime value', () => {
        expect(Reflect.apply(isValidPercentage, undefined, [])).toBe(false);
        expect(Reflect.apply(isValidPercentage, undefined, [undefined])).toBe(false);
    });

    it.each(['min', 'max', 'minInclusive', 'maxInclusive'])(
        'rejects malformed runtime %s fields instead of coercing or defaulting them',
        (key) => {
            for (const value of [null, '0', 'false', 0n, Symbol(key), {}, [], new Number(0)]) {
                expect(Reflect.apply(isValidPercentage, undefined, [50, { [key]: value }])).toBe(
                    false
                );
            }
        }
    );

    it('rejects boolean bounds and numeric inclusion flags', () => {
        for (const key of ['min', 'max']) {
            expect(Reflect.apply(isValidPercentage, undefined, [50, { [key]: false }])).toBe(false);
        }
        for (const key of ['minInclusive', 'maxInclusive']) {
            expect(Reflect.apply(isValidPercentage, undefined, [50, { [key]: 1 }])).toBe(false);
        }
    });

    it('does not coerce number-like values or bounds', () => {
        const conversion = vi.fn(() => {
            throw new Error('Unexpected conversion');
        });
        const value = { [Symbol.toPrimitive]: conversion };
        expect(Reflect.apply(isValidPercentage, undefined, [value])).toBe(false);
        expect(Reflect.apply(isValidPercentage, undefined, [50, { min: value }])).toBe(false);
        expect(Reflect.apply(isValidPercentage, undefined, [50, { max: value }])).toBe(false);
        expect(conversion).not.toHaveBeenCalled();
    });

    it('propagates errors from option property access', () => {
        const error = new Error('Cannot read minimum');
        const options = {
            get min(): number {
                throw error;
            },
        };
        expect(() => isValidPercentage(50, options)).toThrow(error);
    });

    it('preserves frozen options across repeated calls', () => {
        const options = Object.freeze({ min: 10, max: 90, minInclusive: false });
        for (let call = 0; call < 3; call++) {
            expect(isValidPercentage(10, options)).toBe(false);
            expect(isValidPercentage(50, options)).toBe(true);
            expect(isValidPercentage(90, options)).toBe(true);
            expect(isValidPercentage(0)).toBe(true);
        }
        expect(options).toEqual({ min: 10, max: 90, minInclusive: false });
    });

    it('ignores unrelated option properties', () => {
        const options = { min: 25, max: 75, description: 'custom range' };
        expect(isValidPercentage(50, options)).toBe(true);
        expect(isValidPercentage(0, options)).toBe(false);
    });

    it('exports the validator and its options type from the package entry point', () => {
        expect(publicisValidPercentage).toBe(isValidPercentage);
        expect(publicisValidPercentage(25.5)).toBe(true);
        expect(publicisValidPercentage(100, { maxInclusive: false })).toBe(false);
        expectTypeOf(publicisValidPercentage).toEqualTypeOf<
            (value: number, options?: PercentOptions) => boolean
        >();
        expectTypeOf<PercentOptions>().toEqualTypeOf<{
            readonly min?: number;
            readonly max?: number;
            readonly minInclusive?: boolean;
            readonly maxInclusive?: boolean;
        }>();
    });
});
