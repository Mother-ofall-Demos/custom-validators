import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import {
    isValidUnixTimestamp as publicIsValidUnixTimestamp,
    type UnixTimestampUnit,
} from '../../../index.ts';
import { isValidUnixTimestamp } from './is-valid-unix-timestamp.validator.ts';

/** Independent oracle: whether a Date accepts the timestamp's instant without clipping it. */
function isDateRepresentable(milliseconds: number): boolean {
    return !Number.isNaN(new Date(milliseconds).getTime());
}

describe('isValidUnixTimestamp', () => {
    it.each([
        { name: 'the epoch', timestamp: 0, iso: '1970-01-01T00:00:00.000Z' },
        { name: 'negative zero', timestamp: -0, iso: '1970-01-01T00:00:00.000Z' },
        { name: 'a current timestamp', timestamp: 1709251200, iso: '2024-03-01T00:00:00.000Z' },
        { name: 'the 32-bit signed limit', timestamp: 2147483647, iso: '2038-01-19T03:14:07.000Z' },
        { name: 'one second past it', timestamp: 2147483648, iso: '2038-01-19T03:14:08.000Z' },
        { name: 'a pre-epoch timestamp', timestamp: -86400, iso: '1969-12-31T00:00:00.000Z' },
        { name: 'year zero', timestamp: -62167219200, iso: '0000-01-01T00:00:00.000Z' },
        { name: 'the latest second', timestamp: 8.64e12, iso: '+275760-09-13T00:00:00.000Z' },
        { name: 'the earliest second', timestamp: -8.64e12, iso: '-271821-04-20T00:00:00.000Z' },
    ])('accepts $name in seconds by default', ({ timestamp, iso }) => {
        expect(isValidUnixTimestamp(timestamp)).toBe(true);
        expect(isValidUnixTimestamp(timestamp, undefined)).toBe(true);
        expect(isValidUnixTimestamp(timestamp, 'seconds')).toBe(true);
        expect(new Date(timestamp * 1000).toISOString()).toBe(iso);
    });

    it.each([
        { name: 'the epoch', timestamp: 0, iso: '1970-01-01T00:00:00.000Z' },
        { name: 'negative zero', timestamp: -0, iso: '1970-01-01T00:00:00.000Z' },
        { name: 'a current timestamp', timestamp: 1709251200123, iso: '2024-03-01T00:00:00.123Z' },
        {
            name: 'one millisecond before the epoch',
            timestamp: -1,
            iso: '1969-12-31T23:59:59.999Z',
        },
        { name: 'the latest millisecond', timestamp: 8.64e15, iso: '+275760-09-13T00:00:00.000Z' },
        {
            name: 'the earliest millisecond',
            timestamp: -8.64e15,
            iso: '-271821-04-20T00:00:00.000Z',
        },
    ])('accepts $name in milliseconds', ({ timestamp, iso }) => {
        expect(isValidUnixTimestamp(timestamp, 'milliseconds')).toBe(true);
        expect(new Date(timestamp).toISOString()).toBe(iso);
    });

    it.each<{ unit: UnixTimestampUnit; factor: number; limit: number }>([
        { unit: 'seconds', factor: 1000, limit: 8.64e12 },
        { unit: 'milliseconds', factor: 1, limit: 8.64e15 },
    ])('matches Date representability at the $unit boundaries', ({ unit, factor, limit }) => {
        for (const timestamp of [-limit - 1, -limit, -limit + 1, limit - 1, limit, limit + 1]) {
            expect(isValidUnixTimestamp(timestamp, unit)).toBe(
                isDateRepresentable(timestamp * factor)
            );
        }
        expect(isValidUnixTimestamp(limit, unit)).toBe(true);
        expect(isValidUnixTimestamp(limit + 1, unit)).toBe(false);
        expect(isValidUnixTimestamp(-limit - 1, unit)).toBe(false);
    });

    it('applies each unit to the same number independently', () => {
        expect(isValidUnixTimestamp(8.64e15, 'milliseconds')).toBe(true);
        expect(isValidUnixTimestamp(8.64e15, 'seconds')).toBe(false);
        expect(isValidUnixTimestamp(8.64e12 + 1, 'milliseconds')).toBe(true);
        expect(isValidUnixTimestamp(8.64e12 + 1, 'seconds')).toBe(false);
    });

    it('cannot detect a millisecond timestamp mistakenly read as seconds', () => {
        const milliseconds = 1709251200123;
        expect(isValidUnixTimestamp(milliseconds, 'seconds')).toBe(true);
        expect(new Date(milliseconds * 1000).getUTCFullYear()).toBe(56134);
    });

    it.each<{ name: string; timestamp: number }>([
        { name: 'a fractional second', timestamp: 1709251200.5 },
        { name: 'a tiny fraction', timestamp: Number.EPSILON },
        { name: 'the smallest positive number', timestamp: Number.MIN_VALUE },
        { name: 'a negative fraction', timestamp: -0.5 },
        { name: 'NaN', timestamp: NaN },
        { name: 'Infinity', timestamp: Infinity },
        { name: '-Infinity', timestamp: -Infinity },
        { name: 'the largest safe integer', timestamp: Number.MAX_SAFE_INTEGER },
        { name: 'the smallest safe integer', timestamp: Number.MIN_SAFE_INTEGER },
        { name: 'the largest finite number', timestamp: Number.MAX_VALUE },
        { name: 'the smallest finite number', timestamp: -Number.MAX_VALUE },
    ])('rejects $name in both units', ({ timestamp }) => {
        expect(isValidUnixTimestamp(timestamp)).toBe(false);
        expect(isValidUnixTimestamp(timestamp, 'seconds')).toBe(false);
        expect(isValidUnixTimestamp(timestamp, 'milliseconds')).toBe(false);
    });

    it('requires whole units rather than scaling fractional seconds', () => {
        expect(isValidUnixTimestamp(1709251200.123, 'seconds')).toBe(false);
        expect(isValidUnixTimestamp(1709251200123, 'milliseconds')).toBe(true);
        expect(isValidUnixTimestamp(1709251200123.5, 'milliseconds')).toBe(false);
    });

    it.each<{ name: string; timestamp: unknown }>([
        { name: 'a numeric string', timestamp: '1709251200' },
        { name: 'an empty string', timestamp: '' },
        { name: 'an ISO date string', timestamp: '2024-03-01T00:00:00Z' },
        { name: 'a bigint', timestamp: 1709251200n },
        { name: 'a boxed number', timestamp: new Number(1709251200) },
        { name: 'a Date', timestamp: new Date(1709251200000) },
        { name: 'null', timestamp: null },
        { name: 'undefined', timestamp: undefined },
        { name: 'a boolean', timestamp: true },
        { name: 'a symbol', timestamp: Symbol('timestamp') },
        { name: 'an array', timestamp: [1709251200] },
        { name: 'a plain object', timestamp: {} },
        { name: 'a function', timestamp: (): number => 1709251200 },
    ])('rejects $name as a runtime value without coercion', ({ timestamp }) => {
        expect(Reflect.apply(isValidUnixTimestamp, undefined, [timestamp])).toBe(false);
        expect(Reflect.apply(isValidUnixTimestamp, undefined, [timestamp, 'milliseconds'])).toBe(
            false
        );
    });

    it('rejects a missing runtime timestamp', () => {
        expect(Reflect.apply(isValidUnixTimestamp, undefined, [])).toBe(false);
    });

    it.each<unknown>([
        's',
        'ms',
        'second',
        'millisecond',
        'Seconds',
        'MILLISECONDS',
        ' seconds',
        'seconds ',
        '',
        'microseconds',
        'nanoseconds',
        'toString',
        'constructor',
        'hasOwnProperty',
        '__proto__',
        null,
        0,
        1000,
        true,
        Symbol('seconds'),
        ['seconds'],
        {},
    ])('rejects the unsupported runtime unit %s without throwing', (unit) => {
        expect(Reflect.apply(isValidUnixTimestamp, undefined, [0, unit])).toBe(false);
        expect(Reflect.apply(isValidUnixTimestamp, undefined, [1709251200, unit])).toBe(false);
    });

    it('does not call conversion hooks on the timestamp or unit', () => {
        const conversion = vi.fn(() => {
            throw new Error('Unexpected conversion');
        });
        const convertible = {
            [Symbol.toPrimitive]: conversion,
            toString: conversion,
            valueOf: conversion,
        };
        expect(Reflect.apply(isValidUnixTimestamp, undefined, [convertible])).toBe(false);
        expect(Reflect.apply(isValidUnixTimestamp, undefined, [0, convertible])).toBe(false);
        expect(conversion).not.toHaveBeenCalled();
    });

    it('exports the validator and its unit type from the package entry point', () => {
        expect(publicIsValidUnixTimestamp).toBe(isValidUnixTimestamp);
        expect(publicIsValidUnixTimestamp(1709251200)).toBe(true);
        expect(publicIsValidUnixTimestamp(1709251200.5)).toBe(false);
        expect(publicIsValidUnixTimestamp(8.64e15, 'milliseconds')).toBe(true);
        expectTypeOf(publicIsValidUnixTimestamp).toEqualTypeOf<
            (timestamp: number, unit?: UnixTimestampUnit) => boolean
        >();
        expectTypeOf<UnixTimestampUnit>().toEqualTypeOf<'seconds' | 'milliseconds'>();
    });
});
