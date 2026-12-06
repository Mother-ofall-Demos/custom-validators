import { describe, expect, expectTypeOf, it } from 'vitest';
import { isLeapYear as publicIsLeapYear } from '../../../index.ts';
import { isLeapYear } from './is-leap-year.validator.ts';

type RuntimeYearCase = { name: string; value: unknown };
type ThrowingYearCase = { name: string; createInput: (error: Error) => unknown };

describe('isLeapYear', () => {
    it.each([
        '0000',
        '0004',
        '0008',
        '0096',
        '0400',
        '0800',
        '1200',
        '1600',
        '2000',
        '2024',
        '2400',
        '9996',
    ])('accepts leap year %s, preserving leading zeros', (year) => {
        expect(isLeapYear(year)).toBe(true);
    });

    it.each([
        '0001',
        '0002',
        '0003',
        '0099',
        '0100',
        '0200',
        '0300',
        '1700',
        '1800',
        '1900',
        '2023',
        '2100',
        '9999',
    ])('rejects non-leap year %s, including century exceptions', (year) => {
        expect(isLeapYear(year)).toBe(false);
    });

    it('agrees with an independent UTC February-29 calendar check for all 10,000 year strings', () => {
        const calendarDate = new Date(0);
        for (let year = 0; year <= 9999; year++) {
            // setUTCFullYear avoids the Date constructor's special treatment of years 0–99.
            calendarDate.setUTCFullYear(year, 1, 29);
            const expected = calendarDate.getUTCMonth() === 1;
            const input = year.toString().padStart(4, '0');
            expect(isLeapYear(input), input).toBe(expected);
        }
    });

    it.each([0, 1, 2, 3, 4, 5, 6, 8, 1000])(
        'requires exactly four digits for an all-zero year of length %i',
        (length) => {
            expect(isLeapYear('0'.repeat(length))).toBe(length === 4);
        }
    );

    it.each([
        '24',
        '2024.0',
        '2e03',
        '0x10',
        '4.00',
        '-004',
        '+400',
        '-0004',
        '+0400',
        '10000',
        '2024-01-01',
        'year2024',
        '2024/25',
        '２０２４',
        '٢٠٢٤',
    ])('rejects unsupported year notation in %j without normalization', (year) => {
        expect(isLeapYear(year)).toBe(false);
    });

    it.each([
        { name: 'a lowercase letter', character: 'a' },
        { name: 'an uppercase letter', character: 'A' },
        { name: 'a space', character: ' ' },
        { name: 'a hyphen', character: '-' },
        { name: 'a plus sign', character: '+' },
        { name: 'a decimal point', character: '.' },
        { name: 'a tab', character: '\t' },
        { name: 'a newline', character: '\n' },
        { name: 'a carriage return', character: '\r' },
        { name: 'a nonbreaking space', character: '\u00a0' },
        { name: 'a zero-width space', character: '\u200b' },
        { name: 'a Unicode line separator', character: '\u2028' },
        { name: 'a Unicode paragraph separator', character: '\u2029' },
        { name: 'a byte-order mark', character: '\ufeff' },
        { name: 'a null character', character: '\0' },
        { name: 'a fullwidth digit', character: '０' },
        { name: 'an Arabic-Indic digit', character: '٠' },
        { name: 'a superscript digit', character: '⁰' },
        { name: 'a lone surrogate', character: '\ud800' },
        { name: 'an emoji', character: '😀' },
    ])('rejects $name before, after or within the year', ({ character }) => {
        const year = '0000';
        for (let position = 0; position < year.length; position++) {
            const candidate = year.slice(0, position) + character + year.slice(position + 1);
            expect(isLeapYear(candidate), JSON.stringify(candidate)).toBe(false);
        }
        expect(isLeapYear(character + year)).toBe(false);
        expect(isLeapYear(year + character)).toBe(false);
    });

    it.each<RuntimeYearCase>([
        { name: 'a number', value: 2000 },
        { name: 'a boxed number', value: new Number(2000) },
        { name: 'NaN', value: NaN },
        { name: 'infinity', value: Infinity },
        { name: 'a bigint', value: 2000n },
        { name: 'true', value: true },
        { name: 'false', value: false },
        { name: 'a Symbol', value: Symbol('2000') },
        { name: 'a boxed Symbol', value: Object(Symbol('2000')) },
        { name: 'a plain object', value: {} },
        { name: 'an object without conversion methods or length', value: Object.create(null) },
        { name: 'an empty array', value: [] },
        { name: 'a single-element array', value: ['2000'] },
        { name: 'a digit array', value: ['2', '0', '0', '0'] },
        { name: 'a string-valued length', value: { length: '4', toString: () => '2000' } },
        { name: 'a non-leap boxed year', value: new String('1900') },
        { name: 'a non-leap string-like year', value: { length: 4, toString: () => '2001' } },
    ])('returns false for $name under the existing runtime behavior', ({ value }) => {
        expect(Reflect.apply(isLeapYear, undefined, [value])).toBe(false);
    });

    it.each<RuntimeYearCase>([
        { name: 'a boxed string', value: new String('2000') },
        { name: 'a string-like object', value: { length: 4, toString: () => '2000' } },
        {
            name: 'an object with primitive conversion',
            value: { length: 4, [Symbol.toPrimitive]: () => '0400' },
        },
        {
            name: 'an object falling back to valueOf',
            value: { length: 4, toString: () => ({}), valueOf: () => 2000 },
        },
    ])('can accept $name through matching length and string conversion', ({ value }) => {
        expect(Reflect.apply(isLeapYear, undefined, [value])).toBe(true);
    });

    it.each<RuntimeYearCase>([
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        {
            name: 'an unconvertible object with length four',
            value: Object.assign(Object.create(null), { length: 4 }),
        },
        {
            name: 'an object converting to a Symbol',
            value: { length: 4, toString: () => Symbol('2000') },
        },
        {
            name: 'an object converting to a nonprimitive',
            value: { length: 4, [Symbol.toPrimitive]: () => ({}) },
        },
    ])('throws TypeError for $name when required runtime operations fail', ({ value }) => {
        expect(() => Reflect.apply(isLeapYear, undefined, [value])).toThrow(TypeError);
    });

    it.each<ThrowingYearCase>([
        {
            name: 'length property access',
            createInput: (error) => ({
                get length() {
                    throw error;
                },
            }),
        },
        {
            name: 'primitive conversion during the format check',
            createInput: (error) => ({
                length: 4,
                [Symbol.toPrimitive]: () => {
                    throw error;
                },
            }),
        },
        {
            name: 'a toString call',
            createInput: (error) => ({
                length: 4,
                toString: () => {
                    throw error;
                },
            }),
        },
        {
            name: 'a valueOf fallback',
            createInput: (error) => ({
                length: 4,
                toString: () => ({}),
                valueOf: () => {
                    throw error;
                },
            }),
        },
        {
            name: 'string conversion during decimal parsing',
            createInput: (error) => {
                let conversions = 0;
                return {
                    length: 4,
                    toString: () => {
                        conversions++;
                        if (conversions === 1) {
                            return '2000';
                        }
                        throw error;
                    },
                };
            },
        },
    ])('propagates the original error from $name', ({ createInput }) => {
        const inputError = new Error('Cannot read year');
        let receivedError: unknown;
        try {
            Reflect.apply(isLeapYear, undefined, [createInput(inputError)]);
        } catch (error) {
            receivedError = error;
        }
        expect(receivedError).toBe(inputError);
    });

    it('accepts a frozen boxed string without changing its leading zeros', () => {
        const year = Object.freeze(new String('0096'));
        expect(Reflect.apply(isLeapYear, undefined, [year])).toBe(true);
        expect(year.valueOf()).toBe('0096');
    });

    it('exports a plain boolean validator from the package entry point', () => {
        expect(publicIsLeapYear).toBe(isLeapYear);
        expect(publicIsLeapYear('2024')).toBe(true);
        expect(publicIsLeapYear('1900')).toBe(false);
        expectTypeOf(publicIsLeapYear).toEqualTypeOf<(year: string) => boolean>();
        expectTypeOf(isLeapYear('2024')).toEqualTypeOf<boolean>();
    });
});
