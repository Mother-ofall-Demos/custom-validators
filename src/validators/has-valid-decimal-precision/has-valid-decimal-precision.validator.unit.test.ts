import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import {
    hasValidDecimalPrecision as publicHasValidDecimalPrecision,
    type DecimalPrecisionOptions,
} from '../../../index.ts';
import { hasValidDecimalPrecision } from './has-valid-decimal-precision.validator.ts';

/** Asserts that both digit counts are exact: each limit passes as given and fails one lower. */
function expectDigitCounts(value: number, integerDigits: number, fractionDigits: number): void {
    const exactLimits = { maxIntegerDigits: integerDigits, maxFractionDigits: fractionDigits };

    expect(hasValidDecimalPrecision(value, exactLimits)).toBe(true);
    expect(hasValidDecimalPrecision(value, { maxIntegerDigits: integerDigits })).toBe(true);
    expect(hasValidDecimalPrecision(value, { maxFractionDigits: fractionDigits })).toBe(true);

    if (integerDigits > 0) {
        expect(
            hasValidDecimalPrecision(value, { ...exactLimits, maxIntegerDigits: integerDigits - 1 })
        ).toBe(false);
    }

    if (fractionDigits > 0) {
        expect(
            hasValidDecimalPrecision(value, {
                ...exactLimits,
                maxFractionDigits: fractionDigits - 1,
            })
        ).toBe(false);
    }
}

describe('hasValidDecimalPrecision', () => {
    it.each([
        { value: 1, integerDigits: 1, fractionDigits: 0 },
        { value: -1, integerDigits: 1, fractionDigits: 0 },
        { value: 9, integerDigits: 1, fractionDigits: 0 },
        { value: 10, integerDigits: 2, fractionDigits: 0 },
        { value: 100, integerDigits: 3, fractionDigits: 0 },
        { value: 999.99, integerDigits: 3, fractionDigits: 2 },
        { value: -999.99, integerDigits: 3, fractionDigits: 2 },
        { value: 0.5, integerDigits: 0, fractionDigits: 1 },
        { value: -0.5, integerDigits: 0, fractionDigits: 1 },
        { value: 12.345, integerDigits: 2, fractionDigits: 3 },
        { value: 0.001, integerDigits: 0, fractionDigits: 3 },
        { value: 100.001, integerDigits: 3, fractionDigits: 3 },
        { value: 1e-6, integerDigits: 0, fractionDigits: 6 },
        { value: 1e-7, integerDigits: 0, fractionDigits: 7 },
        { value: -1.5e-7, integerDigits: 0, fractionDigits: 8 },
        { value: 1e20, integerDigits: 21, fractionDigits: 0 },
        { value: 1e21, integerDigits: 22, fractionDigits: 0 },
        { value: -1.25e21, integerDigits: 22, fractionDigits: 0 },
        { value: 999999999999999.9, integerDigits: 15, fractionDigits: 1 },
        { value: Number.MAX_SAFE_INTEGER, integerDigits: 16, fractionDigits: 0 },
        // eslint-disable-next-line no-loss-of-precision -- Deliberately tests an already-rounded input.
        { value: 12345678901234567890, integerDigits: 20, fractionDigits: 0 },
        { value: Number.MAX_VALUE, integerDigits: 309, fractionDigits: 0 },
        { value: Number.EPSILON, integerDigits: 0, fractionDigits: 31 },
        { value: Number.MIN_VALUE, integerDigits: 0, fractionDigits: 324 },
    ])(
        'counts $integerDigits integer and $fractionDigits fraction digits in $value',
        ({ value, integerDigits, fractionDigits }) => {
            expectDigitCounts(value, integerDigits, fractionDigits);
        }
    );

    it('agrees with digit counts read from decimal strings of up to 15 significant digits', () => {
        // Any decimal with at most 15 significant digits round-trips through a double, so the
        // number's shortest spelling has exactly the digits written in the source string.
        const nonzeroDigits = (count: number, offset: number): string =>
            Array.from({ length: count }, (_, index) => String(((index + offset) % 9) + 1)).join(
                ''
            );

        for (let integerDigits = 0; integerDigits <= 9; integerDigits++) {
            for (let fractionDigits = 0; fractionDigits <= 6; fractionDigits++) {
                const integerText = integerDigits === 0 ? '0' : nonzeroDigits(integerDigits, 0);
                const fractionTexts =
                    fractionDigits === 0
                        ? ['']
                        : [nonzeroDigits(fractionDigits, 4), `${'0'.repeat(fractionDigits - 1)}7`];

                for (const fractionText of fractionTexts) {
                    for (const sign of ['', '-']) {
                        const value = Number(`${sign}${integerText}.${fractionText}`);

                        expectDigitCounts(value, integerDigits, fractionDigits);
                    }
                }
            }
        }
    });

    it('counts digits across fixed and scientific spellings of every magnitude', () => {
        for (let exponent = -30; exponent <= 30; exponent++) {
            for (const sign of ['', '-']) {
                // 1.5 × 10^exponent has its leading digit at position exponent.
                const value = Number(`${sign}1.5e${exponent}`);

                expectDigitCounts(value, Math.max(0, exponent + 1), Math.max(0, 1 - exponent));
            }
        }
    });

    it.each([
        { value: 1.005, fractionDigits: 3 },
        { value: 0.07, fractionDigits: 2 },
        { value: 0.57, fractionDigits: 2 },
        { value: 1.15, fractionDigits: 2 },
        { value: 4.35, fractionDigits: 2 },
        { value: 19.99, fractionDigits: 2 },
    ])(
        'counts $fractionDigits fraction digits in $value where scaling does not give an integer',
        ({ value, fractionDigits }) => {
            expect(Number.isInteger(value * 10 ** fractionDigits)).toBe(false);
            expect(hasValidDecimalPrecision(value, { maxFractionDigits: fractionDigits })).toBe(
                true
            );
            expect(hasValidDecimalPrecision(value, { maxFractionDigits: fractionDigits - 1 })).toBe(
                false
            );
        }
    );

    it('counts scientific-notation spellings rather than splitting them at a decimal point', () => {
        expect(String(1e-7)).toBe('1e-7');
        expect(hasValidDecimalPrecision(1e-7, { maxFractionDigits: 6 })).toBe(false);
        expect(hasValidDecimalPrecision(1e-7, { maxFractionDigits: 7 })).toBe(true);
        expect(String(1e21)).toBe('1e+21');
        expect(hasValidDecimalPrecision(1e21, { maxIntegerDigits: 21 })).toBe(false);
        expect(hasValidDecimalPrecision(1e21, { maxIntegerDigits: 22 })).toBe(true);
    });

    it('counts the decimal spelling rather than the exact binary expansion', () => {
        expect((0.1).toFixed(20)).toBe('0.10000000000000000555');
        expect(hasValidDecimalPrecision(0.1, { maxFractionDigits: 1 })).toBe(true);
        expect(BigInt(1e23)).toBe(99999999999999991611392n);
        expect(hasValidDecimalPrecision(1e23, { maxIntegerDigits: 23 })).toBe(false);
        expect(hasValidDecimalPrecision(1e23, { maxIntegerDigits: 24 })).toBe(true);
    });

    it('does not repair rounding that happened before the call', () => {
        expect(hasValidDecimalPrecision(0.1 + 0.2, { maxFractionDigits: 2 })).toBe(false);
        expect(hasValidDecimalPrecision(0.1 + 0.2, { maxFractionDigits: 17 })).toBe(true);
        expect(
            hasValidDecimalPrecision(Math.round((0.1 + 0.2) * 100) / 100, { maxFractionDigits: 2 })
        ).toBe(true);
    });

    it('models a NUMERIC(5, 2) column with three integer and two fraction digits', () => {
        const numeric = { maxIntegerDigits: 5 - 2, maxFractionDigits: 2 };

        for (const value of [0, -0, 0.01, 1, 99.9, 999.99, -999.99]) {
            expect(hasValidDecimalPrecision(value, numeric)).toBe(true);
        }

        for (const value of [1000, -1000, 999.999, 0.001, 1234.5]) {
            expect(hasValidDecimalPrecision(value, numeric)).toBe(false);
        }
    });

    it.each([0, -0])('accepts only zero when both limits are %s', (limit) => {
        const options = { maxIntegerDigits: limit, maxFractionDigits: limit };

        expect(hasValidDecimalPrecision(0, options)).toBe(true);
        expect(hasValidDecimalPrecision(-0, options)).toBe(true);

        for (const value of [1, -1, 0.5, Number.MIN_VALUE, Number.MAX_VALUE]) {
            expect(hasValidDecimalPrecision(value, options)).toBe(false);
        }
    });

    it('treats a zero integer limit as a magnitude below one', () => {
        const options = { maxIntegerDigits: 0 };

        for (const value of [0, -0, 0.5, -0.999, 1e-7, Number.MIN_VALUE]) {
            expect(hasValidDecimalPrecision(value, options)).toBe(true);
        }

        for (const value of [1, -1, 1.5, 10]) {
            expect(hasValidDecimalPrecision(value, options)).toBe(false);
        }
    });

    it.each<{ name: string; options: DecimalPrecisionOptions }>([
        { name: 'empty options', options: {} },
        {
            name: 'undefined limits',
            options: { maxIntegerDigits: undefined, maxFractionDigits: undefined },
        },
        {
            name: 'infinite limits',
            options: { maxIntegerDigits: Infinity, maxFractionDigits: Infinity },
        },
    ])('accepts every finite number with $name', ({ options }) => {
        for (const value of [
            0,
            -0,
            1,
            -1.5,
            0.1 + 0.2,
            Number.EPSILON,
            Number.MIN_VALUE,
            -Number.MIN_VALUE,
            Number.MAX_SAFE_INTEGER + 2,
            Number.MAX_VALUE,
            -Number.MAX_VALUE,
        ]) {
            expect(hasValidDecimalPrecision(value, options)).toBe(true);
        }
    });

    it.each([NaN, Infinity, -Infinity])('rejects %s even without limits', (value) => {
        expect(hasValidDecimalPrecision(value, {})).toBe(false);
        expect(
            hasValidDecimalPrecision(value, { maxIntegerDigits: Infinity, maxFractionDigits: 0 })
        ).toBe(false);
    });

    it.each<{ name: string; limit: unknown }>([
        { name: 'a negative integer', limit: -1 },
        { name: 'a fraction', limit: 1.5 },
        { name: 'NaN', limit: NaN },
        { name: 'negative infinity', limit: -Infinity },
        { name: 'an unsafe integer', limit: Number.MAX_SAFE_INTEGER + 1 },
        { name: 'a numeric string', limit: '2' },
        { name: 'an empty string', limit: '' },
        { name: 'null', limit: null },
        { name: 'a boolean', limit: true },
        { name: 'a bigint', limit: 2n },
        { name: 'a boxed number', limit: new Number(2) },
        { name: 'an array', limit: [2] },
    ])('rejects $name as either limit instead of coercing or defaulting it', ({ limit }) => {
        for (const key of ['maxIntegerDigits', 'maxFractionDigits']) {
            const options = { [key]: limit };

            expect(Reflect.apply(hasValidDecimalPrecision, undefined, [0, options])).toBe(false);
            expect(Reflect.apply(hasValidDecimalPrecision, undefined, [1.5, options])).toBe(false);
        }
    });

    it.each<{ name: string; options: unknown }>([
        { name: 'null', options: null },
        { name: 'undefined', options: undefined },
        { name: 'an array', options: [] },
        { name: 'a string', options: '2' },
        { name: 'a number', options: 2 },
        { name: 'a boolean', options: true },
        { name: 'a function', options: (): DecimalPrecisionOptions => ({}) },
    ])('rejects $name as runtime options', ({ options }) => {
        expect(Reflect.apply(hasValidDecimalPrecision, undefined, [1.5, options])).toBe(false);
    });

    it.each<{ name: string; value: unknown }>([
        { name: 'a numeric string', value: '1.5' },
        { name: 'an empty string', value: '' },
        { name: 'a whitespace string', value: ' ' },
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'a boolean', value: true },
        { name: 'a bigint', value: 15n },
        { name: 'a symbol', value: Symbol('1.5') },
        { name: 'a boxed number', value: new Number(1.5) },
        { name: 'an array', value: [1.5] },
        { name: 'an object', value: {} },
        { name: 'a function', value: (): number => 1.5 },
    ])('rejects $name as the value without coercion', ({ value }) => {
        expect(Reflect.apply(hasValidDecimalPrecision, undefined, [value, {}])).toBe(false);
    });

    it('rejects missing runtime arguments', () => {
        expect(Reflect.apply(hasValidDecimalPrecision, undefined, [])).toBe(false);
        expect(Reflect.apply(hasValidDecimalPrecision, undefined, [1.5])).toBe(false);
    });

    it('does not invoke conversion hooks on values or limits', () => {
        const conversion = vi.fn(() => {
            throw new Error('Unexpected numeric conversion');
        });
        const convertible = { [Symbol.toPrimitive]: conversion };

        expect(Reflect.apply(hasValidDecimalPrecision, undefined, [convertible, {}])).toBe(false);
        expect(
            Reflect.apply(hasValidDecimalPrecision, undefined, [
                1.5,
                { maxIntegerDigits: convertible },
            ])
        ).toBe(false);
        expect(
            Reflect.apply(hasValidDecimalPrecision, undefined, [
                1.5,
                { maxFractionDigits: convertible },
            ])
        ).toBe(false);
        expect(conversion).not.toHaveBeenCalled();
    });

    it('propagates errors from option property access', () => {
        const options = Object.defineProperty({}, 'maxFractionDigits', {
            get: (): never => {
                throw new Error('Option getter failed');
            },
        });

        expect(() => hasValidDecimalPrecision(1.5, options)).toThrow('Option getter failed');
    });

    it('accepts frozen options without mutating them and ignores unrelated properties', () => {
        const options = Object.freeze({ maxIntegerDigits: 3, maxFractionDigits: 2, scale: 9 });

        expect(hasValidDecimalPrecision(999.99, options)).toBe(true);
        expect(hasValidDecimalPrecision(999.999, options)).toBe(false);
        expect(options).toEqual({ maxIntegerDigits: 3, maxFractionDigits: 2, scale: 9 });
    });

    it('exports the validator and its options type from the package entry point', () => {
        expect(publicHasValidDecimalPrecision).toBe(hasValidDecimalPrecision);
        expectTypeOf(publicHasValidDecimalPrecision).toEqualTypeOf<
            (value: number, options: DecimalPrecisionOptions) => boolean
        >();
        expectTypeOf<DecimalPrecisionOptions>().toEqualTypeOf<{
            readonly maxIntegerDigits?: number;
            readonly maxFractionDigits?: number;
        }>();
        expect(publicHasValidDecimalPrecision(1.005, { maxFractionDigits: 3 })).toBe(true);
        expect(publicHasValidDecimalPrecision(1e-7, { maxFractionDigits: 6 })).toBe(false);
    });
});
