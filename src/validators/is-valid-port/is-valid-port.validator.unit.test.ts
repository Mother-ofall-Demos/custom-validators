import { describe, expect, expectTypeOf, it } from 'vitest';
import { isValidPort as publicIsValidPort } from '../../../index.ts';
import { isValidPort } from './is-valid-port.validator.ts';

const PORT_TYPES = ['all', 'well_known', 'registered', 'dynamic'] as const;

describe('isValidPort', () => {
    it.each([
        { type: 'all', lower: 0, upper: 65535 },
        { type: 'well_known', lower: 0, upper: 1023 },
        { type: 'registered', lower: 1024, upper: 49151 },
        { type: 'dynamic', lower: 49152, upper: 65535 },
    ] as const)('checks the inclusive boundaries of the $type range', ({ type, lower, upper }) => {
        expect(isValidPort(lower, type)).toBe(true);
        expect(isValidPort(upper, type)).toBe(true);
        expect(isValidPort(Math.floor((lower + upper) / 2), type)).toBe(true);
        expect(isValidPort(lower - 1, type)).toBe(false);
        expect(isValidPort(upper + 1, type)).toBe(false);
    });

    it.each([
        { port: -1, expected: false },
        { port: 0, expected: true },
        { port: 80, expected: true },
        { port: 1023, expected: true },
        { port: 1024, expected: true },
        { port: 49151, expected: true },
        { port: 49152, expected: true },
        { port: 65535, expected: true },
        { port: 65536, expected: false },
    ])('returns $expected for $port with the default all range', ({ port, expected }) => {
        expect(isValidPort(port)).toBe(expected);
        expect(isValidPort(port, undefined)).toBe(expected);
        expect(isValidPort(port, 'all')).toBe(expected);
    });

    it('includes negative zero in the all and well-known ranges', () => {
        expect(isValidPort(-0)).toBe(true);
        expect(isValidPort(-0, 'well_known')).toBe(true);
        expect(isValidPort(-0, 'registered')).toBe(false);
        expect(isValidPort(-0, 'dynamic')).toBe(false);
    });

    it.each([
        -0.5,
        0.5,
        80.5,
        1023.5,
        1024.5,
        49151.5,
        49152.5,
        65534.5,
        65535.5,
        NaN,
        Infinity,
        -Infinity,
        Number.MAX_SAFE_INTEGER,
        Number.MIN_SAFE_INTEGER,
    ])('rejects the fractional, nonfinite, or out-of-range number %s in every range', (port) => {
        for (const type of PORT_TYPES) {
            expect(isValidPort(port, type)).toBe(false);
        }
    });

    it.each<{ name: string; value: unknown }>([
        { name: 'a numeric string', value: '80' },
        { name: 'a numeric string with whitespace', value: ' 80 ' },
        { name: 'an empty string', value: '' },
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'a bigint', value: 80n },
        { name: 'true', value: true },
        { name: 'false', value: false },
        { name: 'a symbol', value: Symbol('port') },
        { name: 'a plain object', value: {} },
        { name: 'an array', value: [80] },
        { name: 'a boxed number', value: new Number(80) },
        { name: 'a number-like object', value: { valueOf: (): number => 80 } },
    ])('rejects $name supplied at runtime without coercion', ({ value }) => {
        for (const type of PORT_TYPES) {
            expect(Reflect.apply(isValidPort, undefined, [value, type])).toBe(false);
        }
    });

    it.each(['invalid', 'ALL', 'well-known', 'registered ', '', null, 1234, Symbol('range')])(
        'throws TypeError for an integer port with an unsupported range selector %s',
        (type) => {
            expect(() => Reflect.apply(isValidPort, undefined, [80, type])).toThrow(TypeError);
        }
    );

    it('propagates errors thrown while converting a runtime range selector to a property key', () => {
        const error = new Error('Cannot convert range selector');
        const type = {
            toString: (): string => {
                throw error;
            },
        };
        expect(() => Reflect.apply(isValidPort, undefined, [80, type])).toThrow(error);
    });

    it('exposes the same validator and optional range selector through the package entry point', () => {
        expect(publicIsValidPort).toBe(isValidPort);
        expect(publicIsValidPort(80)).toBe(true);
        expect(publicIsValidPort(49152, 'dynamic')).toBe(true);
        expect(publicIsValidPort(80.5)).toBe(false);
        expectTypeOf(publicIsValidPort).toEqualTypeOf<
            (port: number, type?: 'well_known' | 'registered' | 'dynamic' | 'all') => boolean
        >();
    });
});
