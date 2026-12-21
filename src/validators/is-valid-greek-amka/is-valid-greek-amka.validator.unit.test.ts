import { afterEach, describe, expect, expectTypeOf, it, vi } from 'vitest';
import { isValidGreekAmka } from './is-valid-greek-amka.validator.ts';

// Test-only oracle: use exact arithmetic and an explicit doubled-digit table,
// independently of the production Luhn utility. Payloads contain ten ASCII digits.
function withIndependentCheckDigit(payload: string): string {
    const sum = [...payload].reduce(
        (total, digit, index) =>
            total + BigInt(index % 2 === 1 ? '0246813579'.charAt(Number(digit)) : digit),
        0n
    );
    return payload + String((10n - (sum % 10n)) % 10n);
}

afterEach(() => vi.useRealTimers());

describe('isValidGreekAmka', () => {
    // Published checksum example, not a claim about registration or a real person's identity:
    // https://arthurdejong.org/python-stdnum/doc/1.20/stdnum.gr.amka
    it('accepts the published checksum example with its leading zero', () => {
        expect(withIndependentCheckDigit('0101309999')).toBe('01013099997');
        expect(isValidGreekAmka('01013099997')).toBe(true);
    });

    // AMKA's date order is day/month/year, as described in section 4 on page 7:
    // https://www.dpa.gr/sites/default/files/2019-10/3_12e_14aa_8_2016anonym.pdf
    it.each([
        { date: '010100', valid: true },
        { date: '131299', valid: true },
        { date: '311299', valid: true },
        { date: '280201', valid: true },
        { date: '290200', valid: true },
        { date: '290204', valid: true },
        { date: '290296', valid: true },
        { date: '311268', valid: true },
        { date: '311269', valid: true },
        { date: '290201', valid: false },
        { date: '290299', valid: false },
        { date: '300200', valid: false },
        { date: '310401', valid: false },
        { date: '310601', valid: false },
        { date: '310901', valid: false },
        { date: '311101', valid: false },
        { date: '000101', valid: false },
        { date: '010001', valid: false },
        { date: '011301', valid: false },
        { date: '320101', valid: false },
        { date: '990101', valid: false },
        { date: '000000', valid: false },
    ])(
        'checks the DDMMYY calendar date $date before accepting a valid checksum',
        ({ date, valid }) => {
            const amka = withIndependentCheckDigit(date + '0000');

            expect(isValidGreekAmka(amka), amka).toBe(valid);
        }
    );

    it.each([
        { month: '01', lastDay: 31 },
        { month: '02', lastDay: 28 },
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
    ])('rejects rollover beyond the final day of month $month', ({ month, lastDay }) => {
        expect(isValidGreekAmka(withIndependentCheckDigit(`${lastDay}${month}010000`))).toBe(true);
        expect(isValidGreekAmka(withIndependentCheckDigit(`${lastDay + 1}${month}010000`))).toBe(
            false
        );
    });

    it.each([
        '0101300000',
        '0101301111',
        '0101305555',
        '0101309999',
        '0101000000',
        '2902000000',
        '2902041234',
        '2902965678',
        '3112999999',
    ])(
        'matches independent exact arithmetic for every check digit of synthetic payload %s',
        (payload) => {
            const expectedCheckDigit = withIndependentCheckDigit(payload).slice(-1);

            for (let digit = 0; digit <= 9; digit++) {
                const candidate = payload + String(digit);
                expect(isValidGreekAmka(candidate), candidate).toBe(
                    String(digit) === expectedCheckDigit
                );
            }
        }
    );

    it.each([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10])(
        'rejects every single-digit corruption at zero-based position %i',
        (position) => {
            const original = '01013099997';
            for (let digit = 0; digit <= 9; digit++) {
                const candidate =
                    original.slice(0, position) + String(digit) + original.slice(position + 1);

                expect(isValidGreekAmka(candidate), candidate).toBe(
                    String(digit) === original.charAt(position)
                );
            }
        }
    );

    it.each([
        { name: 'an empty string', value: '' },
        { name: 'one digit', value: '0' },
        { name: 'ten digits without a check digit', value: '0101309999' },
        { name: 'a missing leading zero', value: '1013099997' },
        { name: 'twelve digits', value: '001013099997' },
        { name: 'a long digit string', value: '0'.repeat(1000) },
        { name: 'all zeros, despite their valid Luhn checksum', value: '00000000000' },
        { name: 'an incorrect check digit', value: '01013099999' },
        { name: 'a country prefix', value: 'GR01013099997' },
        { name: 'hyphen-separated groups', value: '010130-99997' },
        { name: 'space-separated groups', value: '010130 99997' },
    ])('rejects $name without normalization', ({ value }) => {
        expect(isValidGreekAmka(value)).toBe(false);
    });

    it.each([
        { name: 'an uppercase letter', character: 'A' },
        { name: 'a lowercase letter', character: 'a' },
        { name: 'an exponent marker', character: 'e' },
        { name: 'an ASCII space', character: ' ' },
        { name: 'a tab', character: '\t' },
        { name: 'a newline', character: '\n' },
        { name: 'a carriage return', character: '\r' },
        { name: 'a nonbreaking space', character: '\u00a0' },
        { name: 'a byte-order mark', character: '\ufeff' },
        { name: 'a zero-width space', character: '\u200b' },
        { name: 'a null character', character: '\u0000' },
        { name: 'a plus sign', character: '+' },
        { name: 'a hyphen', character: '-' },
        { name: 'a decimal point', character: '.' },
        { name: 'a slash', character: '/' },
        { name: 'a Unicode dash', character: '\u2013' },
        { name: 'a full-width digit', character: '\uff10' },
        { name: 'an Arabic-Indic digit', character: '\u0660' },
        { name: 'a Devanagari digit', character: '\u0966' },
        { name: 'a superscript digit', character: '\u2070' },
        { name: 'a lone surrogate', character: '\ud800' },
    ])('rejects $name at every position', ({ character }) => {
        const original = '01013099997';
        for (let position = 0; position < original.length; position++) {
            const candidate =
                original.slice(0, position) + character + original.slice(position + 1);

            expect(isValidGreekAmka(candidate), `position ${position}`).toBe(false);
        }
    });

    it('preserves the input and its leading zero', () => {
        const amka = '01013099997';

        expect(isValidGreekAmka(amka)).toBe(true);
        expect(amka).toBe('01013099997');
    });

    it('checks calendar validity without inferring a birth century or applying a current-date cutoff', () => {
        vi.useFakeTimers();
        const amka = withIndependentCheckDigit('3112990000');

        vi.setSystemTime(new Date('1950-01-01T00:00:00Z'));
        expect(isValidGreekAmka(amka)).toBe(true);
        vi.setSystemTime(new Date('2200-01-01T00:00:00Z'));
        expect(isValidGreekAmka(amka)).toBe(true);
    });

    it.each<{ name: string; value: unknown }>([
        { name: 'a number', value: 1013099997 },
        { name: 'a bigint', value: 1013099997n },
        { name: 'a boolean', value: false },
        { name: 'a symbol', value: Symbol('01013099997') },
        { name: 'a plain object', value: {} },
        { name: 'an empty array', value: [] },
        { name: 'an eleven-element array', value: Array.from('01013099997') },
    ])('returns false when $name fails the runtime length or digit check', ({ value }) => {
        expect(Reflect.apply(isValidGreekAmka, undefined, [value])).toBe(false);
    });

    it('accepts a string and returns a plain boolean', () => {
        expectTypeOf(isValidGreekAmka).toEqualTypeOf<(amka: string) => boolean>();
    });
});

describe('isValidGreekAmka input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from amka',
        (whitespace) => {
            const value = '01013099997';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidGreekAmka(candidate)).toBe(true);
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
        ['01013099997'],
        new String('01013099997'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string amka (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidGreekAmka, undefined, [value])).toBe(false);
    });
});
