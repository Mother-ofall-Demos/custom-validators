import { describe, expect, it } from 'vitest';
import type { DateInstant } from '../../types/date-instant.type.ts';
import { compareDateInstants, dateToInstant } from './date-instant.utility.ts';

describe('dateToInstant', () => {
    it.each([
        { value: '2024-03-01', expected: [1709251200000, ''] },
        { value: '1970-01-01', expected: [0, ''] },
        { value: '0000-01-01', expected: [-62167219200000, ''] },
        { value: '0099-12-31', expected: [Date.parse('0099-12-31T00:00:00Z'), ''] },
        { value: '2024-02-29', expected: [Date.parse('2024-02-29T00:00:00Z'), ''] },
        { value: '9999-12-31', expected: [Date.parse('9999-12-31T00:00:00Z'), ''] },
    ])('reads date-only $value as midnight UTC', ({ value, expected }) => {
        expect(dateToInstant(value)).toEqual(expected);
    });

    it.each([
        { value: '2024-02-29T12:30:45Z', expected: [1709209845000, ''] },
        { value: '2024-02-29t12:30:45z', expected: [1709209845000, ''] },
        { value: '2024-02-29T12:30:45.123Z', expected: [1709209845123, ''] },
        { value: '2024-02-29T12:30:45.5Z', expected: [1709209845500, ''] },
        { value: '2024-02-29T12:30:45.05Z', expected: [1709209845050, ''] },
        { value: '2024-02-29T12:30:45.000Z', expected: [1709209845000, ''] },
        { value: '2024-02-29T12:30:45.1234567Z', expected: [1709209845123, '4567'] },
        { value: '2024-02-29T12:30:45.1230000Z', expected: [1709209845123, '0000'] },
        { value: '2024-02-29T12:30:45.0000001z', expected: [1709209845000, '0001'] },
        { value: '2024-02-29T12:30:45.123+05:30', expected: [1709190045123, ''] },
        { value: '2024-02-29T12:30:45.123-05:30', expected: [1709229645123, ''] },
        { value: '2024-02-29T12:30:45+00:00', expected: [1709209845000, ''] },
        { value: '2024-02-29T12:30:45-00:00', expected: [1709209845000, ''] },
        { value: '2024-02-29T12:30:45.1234567+05:30', expected: [1709190045123, '4567'] },
        { value: '0000-01-01T00:00:00+23:59', expected: [-62167305540000, ''] },
        { value: '9999-12-31T23:59:59.999-23:59', expected: [253402387139999, ''] },
        { value: '1969-12-31T23:59:59.999Z', expected: [-1, ''] },
    ])('reads timestamp $value as an exact UTC instant', ({ value, expected }) => {
        expect(dateToInstant(value)).toEqual(expected);
    });

    it('agrees with Date.parse for the millisecond part of a fractional offset timestamp', () => {
        const instant = dateToInstant('2024-02-29T12:30:45.9876543-01:15');
        expect(instant).toEqual([Date.parse('2024-02-29T12:30:45.987-01:15'), '6543']);
    });

    it.each([
        { name: 'the Unix epoch', date: new Date(0), expected: [0, ''] },
        { name: 'a negative time value', date: new Date(-1), expected: [-1, ''] },
        {
            name: 'a millisecond time value',
            date: new Date(1709209845123),
            expected: [1709209845123, ''],
        },
        { name: 'the maximum time value', date: new Date(8.64e15), expected: [8.64e15, ''] },
        { name: 'the minimum time value', date: new Date(-8.64e15), expected: [-8.64e15, ''] },
    ])('reads $name from a Date without changing it', ({ date, expected }) => {
        const time = date.getTime();
        expect(dateToInstant(date)).toEqual(expected);
        expect(date.getTime()).toBe(time);
    });

    it.each<{ name: string; value: unknown }>([
        { name: 'an invalid Date', value: new Date(NaN) },
        { name: 'an impossible date', value: '2024-02-30' },
        { name: 'a non-leap February 29', value: '2023-02-29' },
        { name: 'a timestamp without a zone', value: '2024-02-29T12:30:45' },
        { name: 'a timestamp without seconds', value: '2024-02-29T12:30Z' },
        { name: 'a space separator', value: '2024-02-29 12:30:45Z' },
        { name: 'surrounding whitespace', value: ' 2024-02-29' },
        { name: 'a basic-format date', value: '20240229' },
        { name: 'an empty string', value: '' },
        { name: 'an epoch number', value: 1709251200000 },
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'a boxed string', value: new String('2024-02-29') },
        { name: 'a date-like object', value: { getTime: (): number => 0 } },
    ])('returns null for $name', ({ value }) => {
        expect(dateToInstant(value)).toBeNull();
    });
});

describe('compareDateInstants', () => {
    it.each<{ left: DateInstant; right: DateInstant; expected: -1 | 0 | 1 }>([
        { left: [1000, ''], right: [1001, ''], expected: -1 },
        { left: [1001, ''], right: [1000, ''], expected: 1 },
        { left: [-1, '9'], right: [0, ''], expected: -1 },
        { left: [1000, '999'], right: [1001, ''], expected: -1 },
        { left: [1000, ''], right: [1000, ''], expected: 0 },
        { left: [1000, ''], right: [1000, '000'], expected: 0 },
        { left: [1000, '5'], right: [1000, '500'], expected: 0 },
        { left: [1000, ''], right: [1000, '0001'], expected: -1 },
        { left: [1000, '0001'], right: [1000, ''], expected: 1 },
        { left: [1000, '1'], right: [1000, '09'], expected: 1 },
        { left: [1000, '09'], right: [1000, '1'], expected: -1 },
        { left: [1000, '45'], right: [1000, '5'], expected: -1 },
    ])('compares $left with $right as $expected', ({ left, right, expected }) => {
        expect(compareDateInstants(left, right)).toBe(expected);
        expect(compareDateInstants(right, left)).toBe(-expected || 0);
    });
});
