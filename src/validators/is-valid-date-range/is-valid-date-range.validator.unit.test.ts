import { afterEach, describe, expect, expectTypeOf, it, vi } from 'vitest';
import {
    isValidDateRange as publicIsValidDateRange,
    type DateRangeOptions,
} from '../../../index.ts';
import { isValidDateRange } from './is-valid-date-range.validator.ts';

describe('isValidDateRange', () => {
    afterEach(() => vi.useRealTimers());

    it.each<{ name: string; value: string | Date }>([
        { name: 'a date-only string', value: '2024-02-29' },
        { name: 'year zero', value: '0000-01-01' },
        { name: 'year 9999', value: '9999-12-31' },
        { name: 'a UTC timestamp', value: '2024-02-29T23:59:59Z' },
        { name: 'a timestamp with lowercase markers', value: '2024-02-29t12:30:45.123456z' },
        { name: 'an offset timestamp', value: '2024-02-29T12:30:45+05:30' },
        { name: 'a valid Date', value: new Date(Date.UTC(2024, 1, 29)) },
        { name: 'a Date beyond year 9999', value: new Date(8.64e15) },
    ])('accepts $name without bounds', ({ value }) => {
        expect(isValidDateRange(value)).toBe(true);
        expect(isValidDateRange(value, undefined)).toBe(true);
        expect(isValidDateRange(value, {})).toBe(true);
        expect(
            isValidDateRange(value, {
                min: undefined,
                max: undefined,
                minInclusive: undefined,
                maxInclusive: undefined,
            })
        ).toBe(true);
        expect(isValidDateRange(value, { minInclusive: false, maxInclusive: false })).toBe(true);
    });

    it.each([
        { minInclusive: true, maxInclusive: true },
        { minInclusive: false, maxInclusive: true },
        { minInclusive: true, maxInclusive: false },
        { minInclusive: false, maxInclusive: false },
    ])(
        'supports minInclusive=$minInclusive and maxInclusive=$maxInclusive independently',
        ({ minInclusive, maxInclusive }) => {
            const options = { min: '2024-03-01', max: '2024-03-31', minInclusive, maxInclusive };
            expect(isValidDateRange('2024-02-29', options)).toBe(false);
            expect(isValidDateRange('2024-02-29T23:59:59.999Z', options)).toBe(false);
            expect(isValidDateRange('2024-03-01', options)).toBe(minInclusive);
            expect(isValidDateRange('2024-03-01T00:00:00.001Z', options)).toBe(true);
            expect(isValidDateRange('2024-03-15', options)).toBe(true);
            expect(isValidDateRange('2024-03-30T23:59:59.999Z', options)).toBe(true);
            expect(isValidDateRange('2024-03-31', options)).toBe(maxInclusive);
            expect(isValidDateRange('2024-03-31T00:00:00.001Z', options)).toBe(false);
            expect(isValidDateRange('2024-04-01', options)).toBe(false);

            const singleton = { ...options, max: '2024-03-01' };
            expect(isValidDateRange('2024-03-01', singleton)).toBe(minInclusive && maxInclusive);
            expect(isValidDateRange('2024-03-01T00:00:00Z', singleton)).toBe(
                minInclusive && maxInclusive
            );
            expect(isValidDateRange('2024-02-29T23:59:59.999Z', singleton)).toBe(false);
            expect(isValidDateRange('2024-03-01T00:00:00.001Z', singleton)).toBe(false);

            const reversed = { ...options, min: '2024-03-31', max: '2024-03-01' };
            for (const value of ['2024-03-01', '2024-03-15', '2024-03-31']) {
                expect(isValidDateRange(value, reversed)).toBe(false);
            }
        }
    );

    it.each<{ name: string; options: DateRangeOptions; valid: string[]; invalid: string[] }>([
        {
            name: 'a lower bound with an open upper side',
            options: { min: '2024-03-01' },
            valid: ['2024-03-01', '2024-03-01T00:00:00Z', '9999-12-31'],
            invalid: ['0000-01-01', '2024-02-29T23:59:59.999Z'],
        },
        {
            name: 'an exclusive lower bound with an open upper side',
            options: { min: '2024-03-01', minInclusive: false, maxInclusive: false },
            valid: ['2024-03-01T00:00:00.001Z', '9999-12-31T23:59:59Z'],
            invalid: ['2024-03-01', '2024-03-01T00:00:00Z', '2024-02-29'],
        },
        {
            name: 'an upper bound with an open lower side',
            options: { max: '2024-03-01' },
            valid: ['0000-01-01', '2024-02-29T23:59:59.999Z', '2024-03-01'],
            invalid: ['2024-03-01T00:00:00.001Z', '2024-03-02'],
        },
        {
            name: 'an exclusive upper bound with an open lower side',
            options: { max: '2024-03-01', maxInclusive: false, minInclusive: false },
            valid: ['0000-01-01T00:00:00Z', '2024-02-29T23:59:59.999Z'],
            invalid: ['2024-03-01', '2024-03-01T00:00:00Z', '2024-03-02'],
        },
        {
            name: 'a half-open calendar month covering every timestamp in it',
            options: { min: '2024-02-01', max: '2024-03-01', maxInclusive: false },
            valid: ['2024-02-01', '2024-02-29', '2024-02-29T23:59:59.9999999Z'],
            invalid: ['2024-01-31T23:59:59.999Z', '2024-03-01', '2024-03-01T00:00:00.000Z'],
        },
        {
            name: 'timestamp bounds',
            options: {
                min: '2024-03-01T09:00:00+02:00',
                max: '2024-03-01T17:00:00+02:00',
                maxInclusive: false,
            },
            valid: ['2024-03-01T07:00:00Z', '2024-03-01T09:00:00+02:00', '2024-03-01T14:59:59Z'],
            invalid: ['2024-03-01T06:59:59Z', '2024-03-01T15:00:00Z', '2024-03-01'],
        },
        {
            name: 'the full supported string year range',
            options: { min: '0000-01-01', max: '9999-12-31T23:59:59.999Z' },
            valid: ['0000-01-01', '0000-02-29', '9999-12-31T23:59:59.999Z'],
            invalid: ['0000-01-01T00:00:00+00:01', '9999-12-31T23:59:59.9991Z'],
        },
    ])('supports $name', ({ options, valid, invalid }) => {
        for (const value of valid) expect(isValidDateRange(value, options)).toBe(true);
        for (const value of invalid) expect(isValidDateRange(value, options)).toBe(false);
    });

    it('treats a date-only string as midnight UTC at the start of that day', () => {
        const inclusiveDay = { min: '2024-03-01', max: '2024-03-01' };
        expect(isValidDateRange('2024-03-01T00:00:00Z', inclusiveDay)).toBe(true);
        expect(isValidDateRange('2024-03-01T05:30:00+05:30', inclusiveDay)).toBe(true);
        expect(isValidDateRange('2024-02-29T19:00:00-05:00', inclusiveDay)).toBe(true);
        expect(isValidDateRange('2024-03-01T12:00:00Z', inclusiveDay)).toBe(false);
        expect(isValidDateRange(new Date(Date.UTC(2024, 2, 1)), inclusiveDay)).toBe(true);
        expect(isValidDateRange(new Date(Date.UTC(2024, 2, 1, 0, 0, 0, 1)), inclusiveDay)).toBe(
            false
        );
    });

    it('applies written UTC offsets before comparing', () => {
        const options = { min: '2024-03-01' };
        expect(isValidDateRange('2024-03-01T00:30:00+01:00', options)).toBe(false);
        expect(isValidDateRange('2024-02-29T23:30:00-01:00', options)).toBe(true);
        expect(isValidDateRange('2024-03-01T00:00:00-00:00', options)).toBe(true);
        expect(
            isValidDateRange('2024-03-01T00:00:00+00:00', { ...options, minInclusive: false })
        ).toBe(false);
        expect(isValidDateRange('2024-03-01T23:59:00+23:59', { max: '2024-03-01' })).toBe(true);
        expect(isValidDateRange('2024-03-01T23:59:00+23:58', { max: '2024-03-01' })).toBe(false);
    });

    it('compares fractional seconds exactly without rounding or a digit limit', () => {
        const exclusiveMin = { min: '2024-03-01T00:00:00Z', minInclusive: false };
        expect(isValidDateRange('2024-03-01T00:00:00.0000000001Z', exclusiveMin)).toBe(true);
        expect(isValidDateRange('2024-03-01T00:00:00.0000000000Z', exclusiveMin)).toBe(false);
        expect(isValidDateRange(`2024-03-01T00:00:00.${'0'.repeat(500)}1Z`, exclusiveMin)).toBe(
            true
        );

        const exclusiveMax = { max: '2024-03-01T00:00:00.5Z', maxInclusive: false };
        expect(isValidDateRange('2024-03-01T00:00:00.4999999Z', exclusiveMax)).toBe(true);
        expect(isValidDateRange('2024-03-01T00:00:00.5000000Z', exclusiveMax)).toBe(false);
        expect(isValidDateRange('2024-03-01T00:00:00.5000001Z', { max: exclusiveMax.max })).toBe(
            false
        );
        expect(isValidDateRange('2024-03-01T00:00:00.50Z', { max: exclusiveMax.max })).toBe(true);
    });

    it('compares Date bounds at millisecond precision', () => {
        const options = {
            min: new Date(Date.UTC(2024, 2, 1, 0, 0, 0, 123)),
            max: new Date(Date.UTC(2024, 2, 1, 0, 0, 0, 124)),
            maxInclusive: false,
        };
        expect(isValidDateRange('2024-03-01T00:00:00.123Z', options)).toBe(true);
        expect(isValidDateRange('2024-03-01T00:00:00.1239999Z', options)).toBe(true);
        expect(isValidDateRange('2024-03-01T00:00:00.1229999Z', options)).toBe(false);
        expect(isValidDateRange('2024-03-01T00:00:00.124Z', options)).toBe(false);
        expect(isValidDateRange(new Date(Date.UTC(2024, 2, 1, 0, 0, 0, 123)), options)).toBe(true);
        expect(isValidDateRange(new Date(Date.UTC(2024, 2, 1, 0, 0, 0, 124)), options)).toBe(false);
    });

    it('compares Dates outside the four-digit string year range', () => {
        const options = { min: '0000-01-01', max: '9999-12-31' };
        expect(isValidDateRange(new Date(-8.64e15), options)).toBe(false);
        expect(isValidDateRange(new Date(8.64e15), options)).toBe(false);
        expect(isValidDateRange(new Date(-8.64e15), { max: '0000-01-01' })).toBe(true);
        expect(isValidDateRange(new Date(8.64e15), { min: new Date(-8.64e15) })).toBe(true);
    });

    it('does not depend on the current time', () => {
        vi.useFakeTimers();
        const options = { min: '2024-03-01', max: '2024-03-31' };
        for (const now of [Date.UTC(2000, 0, 1), Date.UTC(2024, 2, 15), Date.UTC(2100, 0, 1)]) {
            vi.setSystemTime(now);
            expect(isValidDateRange('2024-03-15', options)).toBe(true);
            expect(isValidDateRange('2024-04-01', options)).toBe(false);
        }
    });

    it.each<{ name: string; value: unknown }>([
        { name: 'an invalid Date', value: new Date(NaN) },
        { name: 'an impossible date', value: '2024-02-30' },
        { name: 'a non-leap February 29', value: '2023-02-29' },
        { name: 'a timestamp without a zone', value: '2024-03-15T12:00:00' },
        { name: 'a timestamp at 24:00', value: '2024-03-15T24:00:00Z' },
        { name: 'a leap second', value: '2016-12-31T23:59:60Z' },
        { name: 'a basic-format date', value: '20240315' },
        { name: 'a locale date', value: '03/15/2024' },
        { name: 'Unicode digits', value: '２０２４-03-15' },
        { name: 'an empty string', value: '' },
        { name: 'an epoch number', value: Date.UTC(2024, 2, 15) },
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'a boolean', value: true },
        { name: 'a bigint', value: 1n },
        { name: 'a symbol', value: Symbol('date') },
        { name: 'a boxed string', value: new String('2024-03-15') },
        { name: 'a plain object', value: {} },
        { name: 'an array', value: ['2024-03-15'] },
        { name: 'a date-like object', value: { getTime: (): number => Date.UTC(2024, 2, 15) } },
        { name: 'a function', value: (): string => '2024-03-15' },
    ])('rejects $name as a value without coercion', ({ value }) => {
        expect(Reflect.apply(isValidDateRange, undefined, [value])).toBe(false);
        expect(
            Reflect.apply(isValidDateRange, undefined, [
                value,
                { min: '2024-03-01', max: '2024-03-31' },
            ])
        ).toBe(false);
    });

    it.each(['minInclusive', 'maxInclusive'])(
        'rejects malformed runtime %s flags even without bounds',
        (key) => {
            for (const flag of [
                null,
                0,
                1,
                'false',
                'true',
                0n,
                Symbol(key),
                {},
                [],
                new Boolean(true),
            ]) {
                expect(
                    Reflect.apply(isValidDateRange, undefined, ['2024-03-15', { [key]: flag }])
                ).toBe(false);
            }
        }
    );

    it.each([
        null,
        true,
        false,
        0,
        NaN,
        '2024-03-01',
        '',
        [],
        ['2024-03-01', '2024-03-31'],
        Symbol('options'),
        1n,
        (): string => '2024-03-01',
    ])('rejects non-object or array runtime options %s', (options) => {
        expect(Reflect.apply(isValidDateRange, undefined, ['2024-03-15', options])).toBe(false);
    });

    it('rejects a missing runtime value', () => {
        expect(Reflect.apply(isValidDateRange, undefined, [])).toBe(false);
    });

    it('does not call conversion hooks on values or bounds', () => {
        const conversion = vi.fn(() => {
            throw new Error('Unexpected conversion');
        });
        const dateLike = {
            [Symbol.toPrimitive]: conversion,
            toString: conversion,
            valueOf: conversion,
        };
        expect(Reflect.apply(isValidDateRange, undefined, [dateLike])).toBe(false);
        expect(Reflect.apply(isValidDateRange, undefined, ['2024-03-15', { min: dateLike }])).toBe(
            false
        );
        expect(Reflect.apply(isValidDateRange, undefined, ['2024-03-15', { max: dateLike }])).toBe(
            false
        );
        expect(conversion).not.toHaveBeenCalled();
    });

    it('propagates errors from option property access', () => {
        const error = new Error('Cannot read minimum');
        const options = {
            get min(): string {
                throw error;
            },
        };
        expect(() => isValidDateRange('2024-03-15', options)).toThrow(error);
    });

    it('preserves Date inputs and frozen options across repeated calls', () => {
        const value = new Date(Date.UTC(2024, 2, 15));
        const min = new Date(Date.UTC(2024, 2, 1));
        const options = Object.freeze({ min, max: '2024-03-31', minInclusive: false });
        for (let call = 0; call < 3; call++) {
            expect(isValidDateRange(value, options)).toBe(true);
            expect(isValidDateRange(min, options)).toBe(false);
            expect(isValidDateRange('2024-03-31', options)).toBe(true);
        }
        expect(value.getTime()).toBe(Date.UTC(2024, 2, 15));
        expect(min.getTime()).toBe(Date.UTC(2024, 2, 1));
        expect(options).toEqual({ min, max: '2024-03-31', minInclusive: false });
    });

    it('ignores unrelated option properties', () => {
        const options = { min: '2024-03-01', max: '2024-03-31', description: 'March' };
        expect(isValidDateRange('2024-03-15', options)).toBe(true);
        expect(isValidDateRange('2024-04-01', options)).toBe(false);
    });

    it('exports the validator and its options type from the package entry point', () => {
        expect(publicIsValidDateRange).toBe(isValidDateRange);
        expect(publicIsValidDateRange('2024-03-15', { min: '2024-03-01' })).toBe(true);
        expect(
            publicIsValidDateRange('2024-03-01', { min: '2024-03-01', minInclusive: false })
        ).toBe(false);
        expectTypeOf(publicIsValidDateRange).toEqualTypeOf<
            (value: string | Date, options?: DateRangeOptions) => boolean
        >();
        expectTypeOf<DateRangeOptions>().toEqualTypeOf<{
            readonly min?: string | Date;
            readonly max?: string | Date;
            readonly minInclusive?: boolean;
            readonly maxInclusive?: boolean;
        }>();
    });
});

describe('isValidDateRange input normalization', () => {
    it('trims both bounds before exact fractional comparison without mutating options', () => {
        const options = Object.freeze({
            min: '\t2024-02-29T12:30:45.1234567+05:30\u00a0',
            max: '\ufeff2024-02-29T07:00:45.1234568Z\n',
            maxInclusive: false,
        });
        expect(isValidDateRange(' 2024-02-29T07:00:45.1234567Z ', options)).toBe(true);
        expect(isValidDateRange(' 2024-02-29T07:00:45.1234568Z ', options)).toBe(false);
        expect(options.min).toBe('\t2024-02-29T12:30:45.1234567+05:30\u00a0');
        expect(options.max).toBe('\ufeff2024-02-29T07:00:45.1234568Z\n');
    });
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from value',
        (whitespace) => {
            const value = '2024-02-29';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidDateRange(candidate)).toBe(true);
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
        ['2024-02-29'],
        new String('2024-02-29'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string value (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidDateRange, undefined, [value])).toBe(false);
    });
});
