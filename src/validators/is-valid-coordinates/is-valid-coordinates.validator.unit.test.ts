import { describe, expect, expectTypeOf, it } from 'vitest';
import { isValidCoordinates } from './is-valid-coordinates.validator.ts';

describe('isValidCoordinates', () => {
    it.each([
        [0, 0],
        [-0, -0],
        [45.5, -120.25],
        [-45.5, 120.25],
        [-90, -180],
        [-90, 180],
        [90, -180],
        [90, 180],
        [Number.MIN_VALUE, -Number.MIN_VALUE],
    ])('accepts latitude %s and longitude %s', (latitude, longitude) => {
        expect(isValidCoordinates(latitude, longitude)).toBe(true);
    });

    it.each([
        { latitude: -90.0001, expected: false },
        { latitude: -90, expected: true },
        { latitude: -89.9999, expected: true },
        { latitude: 89.9999, expected: true },
        { latitude: 90, expected: true },
        { latitude: 90.0001, expected: false },
    ])('returns $expected at latitude boundary $latitude', ({ latitude, expected }) => {
        expect(isValidCoordinates(latitude, 0)).toBe(expected);
    });

    it.each([
        { longitude: -180.0001, expected: false },
        { longitude: -180, expected: true },
        { longitude: -179.9999, expected: true },
        { longitude: 179.9999, expected: true },
        { longitude: 180, expected: true },
        { longitude: 180.0001, expected: false },
    ])('returns $expected at longitude boundary $longitude', ({ longitude, expected }) => {
        expect(isValidCoordinates(0, longitude)).toBe(expected);
    });

    it('requires latitude first and longitude second', () => {
        expect(isValidCoordinates(45, 120)).toBe(true);
        expect(isValidCoordinates(120, 45)).toBe(false);
    });

    it.each([-360, 360, 540])('rejects longitude %s without wrapping it', (longitude) => {
        expect(isValidCoordinates(0, longitude)).toBe(false);
    });

    it.each([NaN, Infinity, -Infinity, Number.MAX_VALUE, -Number.MAX_VALUE])(
        'rejects the nonfinite or excessive value %s in either position',
        (value) => {
            expect(isValidCoordinates(value, 0)).toBe(false);
            expect(isValidCoordinates(0, value)).toBe(false);
        }
    );

    it.each<{ name: string; value: unknown }>([
        { name: 'a numeric string', value: '45.5' },
        { name: 'a numeric string with surrounding whitespace', value: ' 45.5 ' },
        { name: 'an empty string', value: '' },
        { name: 'a whitespace-only string', value: ' \t\n' },
        { name: 'null', value: null },
        { name: 'true', value: true },
        { name: 'false', value: false },
        { name: 'a bigint', value: 45n },
        { name: 'a boxed number', value: new Number(45) },
        { name: 'a numeric array', value: [45] },
        { name: 'a number-like object', value: { valueOf: (): number => 45 } },
    ])('accepts $name at runtime through the existing numeric comparisons', ({ value }) => {
        expect(Reflect.apply(isValidCoordinates, undefined, [value, 0])).toBe(true);
        expect(Reflect.apply(isValidCoordinates, undefined, [0, value])).toBe(true);
    });

    it.each<{ name: string; value: unknown }>([
        { name: 'undefined', value: undefined },
        { name: 'a nonnumeric string', value: 'not-a-coordinate' },
        { name: 'a string with a degree suffix', value: '45°' },
        { name: 'a full-width numeric string', value: '４５' },
        { name: 'an excessive numeric string', value: '181' },
        { name: 'a plain object', value: {} },
    ])('rejects $name at runtime when its comparison fails', ({ value }) => {
        expect(Reflect.apply(isValidCoordinates, undefined, [value, 0])).toBe(false);
        expect(Reflect.apply(isValidCoordinates, undefined, [0, value])).toBe(false);
    });

    it('throws TypeError for a Symbol when its comparison is evaluated', () => {
        const value = Symbol('coordinate');
        expect(() => Reflect.apply(isValidCoordinates, undefined, [value, 0])).toThrow(TypeError);
        expect(() => Reflect.apply(isValidCoordinates, undefined, [0, value])).toThrow(TypeError);
    });

    it('propagates errors thrown during primitive conversion of runtime inputs', () => {
        const error = new Error('Cannot convert coordinate');
        const value = {
            valueOf: (): number => {
                throw error;
            },
        };
        expect(() => Reflect.apply(isValidCoordinates, undefined, [value, 0])).toThrow(error);
        expect(() => Reflect.apply(isValidCoordinates, undefined, [0, value])).toThrow(error);
    });

    it('does not evaluate longitude after a failed latitude comparison', () => {
        expect(Reflect.apply(isValidCoordinates, undefined, [-91, Symbol('longitude')])).toBe(
            false
        );
        expect(Reflect.apply(isValidCoordinates, undefined, [91, Symbol('longitude')])).toBe(false);
    });

    it('accepts two numbers and returns a plain boolean', () => {
        expectTypeOf(isValidCoordinates).toEqualTypeOf<
            (latitude: number, longitude: number) => boolean
        >();
    });
});
