import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import { isValidIsoDate as publicIsValidIsoDate } from '../../../index.ts';
import { isValidIsoDate } from './is-valid-iso-date.validator.ts';

type RuntimeIsoDateCase = { name: string; value: unknown };

// Independent calendar oracle: month lengths and arithmetic Gregorian leap-year rules.
function daysInMonth(year: number, month: number): number {
    if (month === 2) {
        return year % 400 === 0 || (year % 4 === 0 && year % 100 !== 0) ? 29 : 28;
    }
    return [4, 6, 9, 11].includes(month) ? 30 : 31;
}

describe('isValidIsoDate', () => {
    it.each([
        '0000-01-01',
        '0000-02-29',
        '0001-01-01',
        '0096-02-29',
        '0099-12-31',
        '0400-02-29',
        '1582-10-10',
        '1900-02-28',
        '2000-02-29',
        '2024-02-29',
        '2026-12-06',
        '2400-02-29',
        '9999-12-31',
    ])('accepts Gregorian calendar date %s', (value) => {
        expect(isValidIsoDate(value)).toBe(true);
    });

    it.each([0, 1, 4, 99, 100, 400, 1582, 1600, 1700, 1900, 2000, 2023, 2024, 2100, 2400, 9999])(
        'matches independent month-length arithmetic for year %i',
        (year) => {
            for (let month = 1; month <= 12; month++) {
                const lastDay = daysInMonth(year, month);
                for (const day of [0, 1, lastDay, lastDay + 1]) {
                    const date = [
                        year.toString().padStart(4, '0'),
                        month.toString().padStart(2, '0'),
                        day.toString().padStart(2, '0'),
                    ].join('-');
                    const expected = day >= 1 && day <= lastDay;
                    expect(isValidIsoDate(date), date).toBe(expected);
                    expect(isValidIsoDate(date + 'T12:30:45.123+05:30'), date).toBe(expected);
                }
            }
        }
    );

    it.each([
        '2024-02-29T00:00:00Z',
        '2024-02-29T23:59:59Z',
        '2024-02-29t12:30:45z',
        '2024-02-29t12:30:45Z',
        '2024-02-29T12:30:45z',
        '2024-02-29T12:30:45.0Z',
        '2024-02-29T12:30:45.12345678901234567890Z',
        '2024-02-29T12:30:45+00:00',
        '2024-02-29T12:30:45-00:00',
        '2024-02-29T12:30:45+05:30',
        '2024-02-29T12:30:45-07:00',
        '2024-02-29T12:30:45+23:59',
        '2024-02-29T12:30:45-23:59',
        '0000-01-01T00:00:00+23:59',
        '9999-12-31T23:59:59-23:59',
    ])('accepts supported timestamp %s without converting its instant', (value) => {
        expect(isValidIsoDate(value)).toBe(true);
    });

    it.each([-1, 0, 1, 9, 10, 19, 20, 23, 24, 25, 99])(
        'requires time hours 00–23 for hour %i',
        (hour) => {
            const value = `2024-02-29T${hour.toString().padStart(2, '0')}:00:00Z`;
            expect(isValidIsoDate(value)).toBe(hour >= 0 && hour <= 23);
        }
    );

    it.each([-1, 0, 1, 9, 10, 59, 60, 99])(
        'requires time minutes and seconds 00–59 for value %i',
        (part) => {
            const field = part.toString().padStart(2, '0');
            const expected = part >= 0 && part <= 59;
            expect(isValidIsoDate(`2024-02-29T00:${field}:00Z`)).toBe(expected);
            expect(isValidIsoDate(`2024-02-29T00:00:${field}Z`)).toBe(expected);
        }
    );

    it.each([0, 1, 9, 10, 19, 20, 23, 24, 99])(
        'requires offset hours 00–23 for hour %i with either sign',
        (hour) => {
            for (const sign of ['+', '-']) {
                for (const minute of ['00', '59']) {
                    const value = `2024-02-29T12:30:45${sign}${hour.toString().padStart(2, '0')}:${minute}`;
                    expect(isValidIsoDate(value), value).toBe(hour <= 23);
                }
            }
        }
    );

    it.each([0, 1, 9, 10, 59, 60, 99])(
        'requires offset minutes 00–59 for minute %i with either sign',
        (minute) => {
            for (const sign of ['+', '-']) {
                const value = `2024-02-29T12:30:45${sign}05:${minute.toString().padStart(2, '0')}`;
                expect(isValidIsoDate(value), value).toBe(minute <= 59);
            }
        }
    );

    it('does not cap or round fractional-second digits', () => {
        const fraction = '9'.repeat(10000);
        expect(isValidIsoDate(`2024-02-29T23:59:59.${fraction}Z`)).toBe(true);
        expect(isValidIsoDate(`2024-02-29T23:59:59.${fraction}+05:30`)).toBe(true);
        expect(isValidIsoDate(`2024-02-29T23:59:59.${fraction}aZ`)).toBe(false);
    });

    it.each([
        '',
        '0000-02-30',
        '0001-02-29',
        '0100-02-29',
        '1900-02-29',
        '2023-02-29',
        '2024-04-31',
        '2024-00-01',
        '2024-13-01',
        '2024-01-00',
        '2024-01-32',
        '2024-99-99',
        '2024',
        '2024-02',
        '20240229',
        '2024-W09-4',
        '2024-060',
        '+002024-02-29',
        '-000001-01-01',
        '10000-01-01',
        '24-02-29',
        '2024-2-29',
        '2024-02-9',
        '2024/02/29',
        '2024-02-29Z',
        '12:30:45Z',
        '2024-02-29T12:30:45',
        '2024-02-29T12:30Z',
        '2024-02-29 12:30:45Z',
        '2024-02-29TT12:30:45Z',
        '2024-02-29T1:30:45Z',
        '2024-02-29T12:3:45Z',
        '2024-02-29T12:30:4Z',
        '2024-02-29T24:00:00Z',
        '2016-12-31T23:59:60Z',
        '2024-02-29T12:30:45.Z',
        '2024-02-29T12:30:45,123Z',
        '2024-02-29T12:30.123Z',
        '2024-02-29T12:30:45+24:00',
        '2024-02-29T12:30:45+00:60',
        '2024-02-29T12:30:45+5:30',
        '2024-02-29T12:30:45+05:3',
        '2024-02-29T12:30:45+0530',
        '2024-02-29T12:30:45+05',
        '2024-02-29T12:30:45Z+05:30',
        '2024-02-29T12:30:45+05:30Z',
        '2024-02-29T12:30:45[Europe/Athens]',
        '2024-02-29T12:30:45+05:30[Asia/Kolkata]',
        '2024-02-29/2024-03-01',
        'P1D',
    ])('rejects invalid dates or unsupported profile syntax in %j', (value) => {
        expect(isValidIsoDate(value)).toBe(false);
    });

    it.each([
        { name: 'a zero-width space', character: '\u200b' },
        { name: 'a null character', character: '\0' },
    ])('rejects $name without whitespace removal or normalization', ({ character }) => {
        for (const value of ['2024-02-29', '2024-02-29T12:30:45.123Z']) {
            for (const candidate of [
                character + value,
                value + character,
                value.slice(0, 5) + character + value.slice(6),
            ]) {
                expect(isValidIsoDate(candidate), JSON.stringify(candidate)).toBe(false);
            }
        }
    });

    it.each([
        '２０２４-02-29',
        '٢٠٢٤-02-29',
        '2024−02−29',
        '2024-02-29Ｔ12:30:45Z',
        '2024-02-29T１２:30:45Z',
        '2024-02-29T12：30:45Z',
        '2024-02-29T12:30:45Ｚ',
        '2024-02-29T12:30:45＋05:30',
        '2024-02-29T12:30:45+٠٥:30',
        '2024-02-29\ud800',
    ])('rejects non-ASCII syntax in %j without Unicode conversion', (value) => {
        expect(isValidIsoDate(value)).toBe(false);
    });

    it.each(['UTC', 'America/New_York', 'Pacific/Apia'])(
        'checks written calendar and clock fields independently of host time zone %s',
        (timeZone) => {
            vi.stubEnv('TZ', timeZone);
            expect(isValidIsoDate('2011-12-30')).toBe(true);
            expect(isValidIsoDate('2024-03-10T02:30:00-05:00')).toBe(true);
            expect(isValidIsoDate('2024-02-30T12:00:00Z')).toBe(false);
        }
    );

    it.each<RuntimeIsoDateCase>([
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'a number', value: 20240229 },
        { name: 'NaN', value: NaN },
        { name: 'infinity', value: Infinity },
        { name: 'a bigint', value: 20240229n },
        { name: 'true', value: true },
        { name: 'false', value: false },
        { name: 'a Symbol', value: Symbol('2024-02-29') },
        { name: 'a Date', value: new Date('2024-02-29T12:30:45Z') },
        { name: 'an invalid Date', value: new Date(NaN) },
        { name: 'a boxed string', value: new String('2024-02-29') },
        { name: 'an array', value: ['2024-02-29'] },
        { name: 'a string-like object', value: { toString: () => '2024-02-29' } },
        { name: 'a function', value: () => '2024-02-29' },
    ])('rejects $name without runtime coercion', ({ value }) => {
        expect(Reflect.apply(isValidIsoDate, undefined, [value])).toBe(false);
    });

    it('does not inspect properties or conversion hooks on non-string inputs', () => {
        const fail = vi.fn(() => {
            throw new Error('Unexpected input access');
        });
        const value = {
            get length() {
                return fail();
            },
            toString: fail,
            [Symbol.toPrimitive]: fail,
        };
        expect(Reflect.apply(isValidIsoDate, undefined, [value])).toBe(false);
        expect(fail).not.toHaveBeenCalled();
    });

    it('exports a plain boolean validator from the package entry point', () => {
        expect(publicIsValidIsoDate).toBe(isValidIsoDate);
        expect(publicIsValidIsoDate('2024-02-29')).toBe(true);
        expect(publicIsValidIsoDate('2023-02-29')).toBe(false);
        expectTypeOf(publicIsValidIsoDate).toEqualTypeOf<(value: string) => boolean>();
    });
});

describe('isValidIsoDate input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from value',
        (whitespace) => {
            const value = '2024-02-29';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidIsoDate(candidate)).toBe(true);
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
        expect(Reflect.apply(isValidIsoDate, undefined, [value])).toBe(false);
    });
});
