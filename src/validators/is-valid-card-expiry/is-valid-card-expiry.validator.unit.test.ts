import { afterEach, describe, expect, expectTypeOf, it, vi } from 'vitest';
import { isValidCardExpiry as publicIsValidCardExpiry } from '../../../index.ts';
import { isValidCardExpiry } from './is-valid-card-expiry.validator.ts';

afterEach(() => vi.useRealTimers());

describe('isValidCardExpiry', () => {
    it.each([
        { name: 'MM/YY', value: '11/30' },
        { name: 'MM/YYYY', value: '11/2030' },
        { name: 'YYYY-MM', value: '2030-11' },
        { name: 'YYYY-MM-DD at the start of the month', value: '2030-11-01' },
        { name: 'YYYY-MM-DD at the end of the month', value: '2030-11-30' },
        { name: 'a Date at the start of the month', value: new Date(2030, 10, 1) },
        {
            name: 'a Date at the final millisecond of the month',
            value: new Date(2030, 10, 30, 23, 59, 59, 999),
        },
    ])('accepts $name through the entire expiry month', ({ value }) => {
        expect(isValidCardExpiry(value, new Date(2030, 10, 30, 23, 59, 59, 999))).toBe(true);
        expect(isValidCardExpiry(value, new Date(2030, 11, 1))).toBe(false);
    });

    it.each([
        { name: 'MM/YY', value: '11/30' },
        { name: 'MM/YYYY', value: '11/2030' },
        { name: 'YYYY-MM', value: '2030-11' },
        { name: 'YYYY-MM-DD', value: '2030-11-30' },
        { name: 'a Date', value: new Date(2030, 10, 30, 23, 59, 59, 999) },
    ])('accepts $name as an explicit reference', ({ value }) => {
        expect(isValidCardExpiry('11/30', value)).toBe(true);
        expect(isValidCardExpiry('12/30', value)).toBe(true);
        expect(isValidCardExpiry('10/30', value)).toBe(false);
    });

    it.each([
        { name: 'the previous month', expiry: '10/30', reference: '2030-11-01', valid: false },
        { name: 'the same month', expiry: '11/30', reference: '2030-11-30', valid: true },
        { name: 'the following month', expiry: '12/30', reference: '2030-11-30', valid: true },
        { name: 'December before January', expiry: '12/30', reference: '2031-01-01', valid: false },
        { name: 'January after December', expiry: '01/31', reference: '2030-12-31', valid: true },
        {
            name: 'an earlier year with a later month',
            expiry: '12/29',
            reference: '2030-01-01',
            valid: false,
        },
        {
            name: 'a later year with an earlier month',
            expiry: '01/31',
            reference: '2030-12-01',
            valid: true,
        },
        {
            name: 'no maximum future interval',
            expiry: '9999-12',
            reference: '2030-11-01',
            valid: true,
        },
        { name: 'a year below 100', expiry: '0099-12-31', reference: '0099-12-01', valid: true },
        { name: 'year one', expiry: '01/0001', reference: '0001-01-31', valid: true },
        { name: 'an older four-digit year', expiry: '11/1999', reference: '2000-01', valid: false },
        {
            name: 'an early day in the current month',
            expiry: '2030-11-01',
            reference: '2030-11-30',
            valid: true,
        },
        {
            name: 'a calendar date skipped by some local time zones',
            expiry: '2011-12-30',
            reference: '2011-12-01',
            valid: true,
        },
    ])('compares $name by year and month', ({ expiry, reference, valid }) => {
        expect(isValidCardExpiry(expiry, reference)).toBe(valid);
    });

    it.each([
        { expiry: '01/00', lastMonth: '2000-01-31', nextMonth: '2000-02-01' },
        { expiry: '01/68', lastMonth: '2068-01-31', nextMonth: '2068-02-01' },
        { expiry: '01/69', lastMonth: '2069-01-31', nextMonth: '2069-02-01' },
        { expiry: '12/99', lastMonth: '2099-12-31', nextMonth: '2100-01-01' },
    ])(
        'interprets $expiry in 2000–2099 without a sliding century',
        ({ expiry, lastMonth, nextMonth }) => {
            expect(isValidCardExpiry(expiry, lastMonth)).toBe(true);
            expect(isValidCardExpiry(expiry, nextMonth)).toBe(false);
        }
    );

    it.each([
        { month: '01', lastDay: 31 },
        { month: '02', lastDay: 29 },
        { month: '03', lastDay: 31 },
        { month: '04', lastDay: 30 },
        { month: '05', lastDay: 31 },
        { month: '06', lastDay: 30 },
        { month: '07', lastDay: 31 },
        { month: '08', lastDay: 31 },
        { month: '09', lastDay: 30 },
        { month: '10', lastDay: 31 },
        { month: '11', lastDay: 30 },
        { month: '12', lastDay: 31 },
    ])('checks the final calendar day of month $month without rollover', ({ month, lastDay }) => {
        expect(isValidCardExpiry(`2032-${month}-${lastDay}`, '2032-01-01')).toBe(true);
        expect(isValidCardExpiry(`2032-${month}-${lastDay + 1}`, '2032-01-01')).toBe(false);
    });

    it.each([
        { expiry: '2000-02-29', valid: true },
        { expiry: '1900-02-29', valid: false },
        { expiry: '2028-02-29', valid: true },
        { expiry: '2030-02-29', valid: false },
        { expiry: '2100-02-29', valid: false },
        { expiry: '2400-02-29', valid: true },
    ])('checks Gregorian leap-year rules for $expiry', ({ expiry, valid }) => {
        expect(isValidCardExpiry(expiry, '0001-01-01')).toBe(valid);
    });

    it.each([
        { name: 'an empty string', value: '' },
        { name: 'only spaces', value: '   ' },
        { name: 'an arbitrary string', value: 'invalid' },
        { name: 'a zero month in MM/YY', value: '00/30' },
        { name: 'a month above twelve in MM/YY', value: '13/30' },
        { name: 'a zero month in ISO format', value: '2030-00' },
        { name: 'a month above twelve in ISO format', value: '2030-13' },
        { name: 'a zero day', value: '2030-11-00' },
        { name: 'a nonexistent day', value: '2030-11-31' },
        { name: 'a zero year in MM/YYYY', value: '11/0000' },
        { name: 'a zero ISO year', value: '0000-11-01' },
        { name: 'a single-digit slash month', value: '1/30' },
        { name: 'a single-digit ISO month', value: '2030-1' },
        { name: 'a single-digit day', value: '2030-11-1' },
        { name: 'a single-digit year', value: '11/3' },
        { name: 'a three-digit year', value: '11/030' },
        { name: 'a five-digit year', value: '11/02030' },
        { name: 'an expanded ISO year', value: '+010000-11-01' },
        { name: 'a negative year', value: '-0001-11-01' },
        { name: 'a three-digit month', value: '011/30' },
        { name: 'an ambiguous date order', value: '11/30/2030' },
        { name: 'a compact expiry', value: '1130' },
        { name: 'a year alone', value: '2030' },
        { name: 'a compact ISO date', value: '20301101' },
        { name: 'a hyphen instead of a slash', value: '11-30' },
        { name: 'a slash instead of an ISO hyphen', value: '2030/11/01' },
        { name: 'an ISO week date', value: '2030-W44-5' },
        { name: 'an ISO ordinal date', value: '2030-305' },
        { name: 'a named month', value: 'Nov 2030' },
        { name: 'an internal space', value: '11 /30' },
        { name: 'a null character', value: '11/30\u0000' },
        { name: 'a Unicode slash', value: '11\u221530' },
        { name: 'a Unicode dash', value: '2030\u201311' },
        { name: 'full-width digits', value: '\uff11\uff11/30' },
        { name: 'Arabic-Indic digits', value: '\u0661\u0661/30' },
        { name: 'an ISO timestamp in UTC', value: '2030-11-01T00:00:00Z' },
        { name: 'an ISO timestamp with an offset', value: '2030-11-01T00:00:00+02:00' },
        { name: 'a timestamp without an offset', value: '2030-11-01T00:00:00' },
        { name: 'a date and time separated by a space', value: '2030-11-01 00:00:00' },
        { name: 'an invalid Date', value: new Date(NaN) },
    ])('rejects $name in either argument', ({ value }) => {
        expect(isValidCardExpiry(value, '2030-11-01')).toBe(false);
        expect(isValidCardExpiry('9999-12', value)).toBe(false);
        expect(isValidCardExpiry(value, value)).toBe(false);
    });

    it.each<{ name: string; value: unknown }>([
        { name: 'null', value: null },
        { name: 'a number', value: 203011 },
        { name: 'NaN', value: NaN },
        { name: 'a bigint', value: 203011n },
        { name: 'a boolean', value: false },
        { name: 'a symbol', value: Symbol('11/30') },
        { name: 'a plain object', value: {} },
        { name: 'an array', value: ['11/30'] },
        { name: 'a boxed string', value: new String('11/30') },
        {
            name: 'a date-like object',
            value: { getTime: () => 0, getFullYear: () => 2030, getMonth: () => 10 },
        },
        { name: 'an object with a toString method', value: { toString: () => '11/30' } },
    ])('returns false for $name supplied at runtime in either argument', ({ value }) => {
        expect(Reflect.apply(isValidCardExpiry, undefined, [value, '2030-11-01'])).toBe(false);
        expect(Reflect.apply(isValidCardExpiry, undefined, ['11/30', value])).toBe(false);
    });

    it('uses local calendar months for Date inputs without mutating them', () => {
        const expiry = new Date(2030, 10, 1, 0, 0, 0, 1);
        const reference = new Date(2030, 10, 30, 23, 59, 59, 999);
        const originalExpiryTime = expiry.getTime();
        const originalReferenceTime = reference.getTime();

        expect(isValidCardExpiry(expiry, reference)).toBe(true);
        expect(isValidCardExpiry(expiry, new Date(2030, 11, 1))).toBe(false);
        expect(expiry.getTime()).toBe(originalExpiryTime);
        expect(reference.getTime()).toBe(originalReferenceTime);
    });

    it('preserves invalid Date inputs', () => {
        const invalidDate = new Date(NaN);

        expect(isValidCardExpiry(invalidDate, invalidDate)).toBe(false);
        expect(invalidDate.getTime()).toBeNaN();
    });

    it.each([-1, 0, 99, 10000])('preserves the local year %s for Date inputs', (year) => {
        const expiry = new Date(2030, 10, 1);
        const reference = new Date(2030, 10, 30, 23, 59, 59, 999);
        const nextMonth = new Date(2030, 11, 1);
        expiry.setFullYear(year);
        reference.setFullYear(year);
        nextMonth.setFullYear(year);

        expect(isValidCardExpiry(expiry, reference)).toBe(true);
        expect(isValidCardExpiry(expiry, nextMonth)).toBe(false);
        expect(expiry.getFullYear()).toBe(year);
        expect(reference.getFullYear()).toBe(year);
    });

    it('evaluates the default reference on each call and expires at the next local month', () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date(2030, 10, 30, 23, 59, 59, 999));

        expect(isValidCardExpiry('11/30')).toBe(true);
        expect(isValidCardExpiry('10/30')).toBe(false);
        expect(isValidCardExpiry('12/30')).toBe(true);

        vi.advanceTimersByTime(1);

        expect(isValidCardExpiry('11/30')).toBe(false);
        expect(isValidCardExpiry('12/30')).toBe(true);
    });

    it('uses the current date for an explicitly undefined reference', () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date(2030, 10, 15));

        expect(isValidCardExpiry('11/30', undefined)).toBe(true);
        expect(Reflect.apply(isValidCardExpiry, undefined, [undefined])).toBe(false);
    });

    it('uses the explicit reference independently of the current date', () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date(2050, 0, 1));

        expect(isValidCardExpiry('11/30', '2030-10-01')).toBe(true);
        expect(isValidCardExpiry('11/30', '2030-12-01')).toBe(false);
    });

    it('accepts strings or Dates with an optional reference and returns a plain boolean', () => {
        expectTypeOf(isValidCardExpiry).toEqualTypeOf<
            (expiry: string | Date, referenceDate?: string | Date) => boolean
        >();
    });

    it('exposes the same validator through the package entry point', () => {
        expect(publicIsValidCardExpiry).toBe(isValidCardExpiry);
        expectTypeOf(publicIsValidCardExpiry).toEqualTypeOf<typeof isValidCardExpiry>();
        expect(publicIsValidCardExpiry('11/30', '2030-11-30')).toBe(true);
        expect(publicIsValidCardExpiry('11/30', '2030-12-01')).toBe(false);
    });
});

describe('isValidCardExpiry input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from expiry',
        (whitespace) => {
            const value = '11/2030';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidCardExpiry(candidate, '2030-11-01')).toBe(true);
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
        ['11/2030'],
        new String('11/2030'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string expiry (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidCardExpiry, undefined, [value, '2030-11-01'])).toBe(false);
    });
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from referenceDate',
        (whitespace) => {
            const value = '2030-11-01';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidCardExpiry('11/2030', candidate)).toBe(true);
            }
        }
    );

    it.each([
        null,
        123,
        123n,
        true,
        Symbol('input'),
        [],
        ['2030-11-01'],
        new String('2030-11-01'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string referenceDate (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidCardExpiry, undefined, ['11/2030', value])).toBe(false);
    });
});
