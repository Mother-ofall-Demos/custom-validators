import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import { isValidIsbn10, isValidMod11 as publicIsValidMod11 } from '../../../index.ts';
import * as decimalModulusUtility from '../../utilities/decimal-modulus/decimal-modulus.utility.ts';
import { iso7064Mod11_10 } from '../../utilities/iso-7064-mod-11-10/iso-7064-mod-11-10.utility.ts';
import { isValidMod11 } from './is-valid-mod11.validator.ts';

type RuntimeMod11Case = { name: string; value: unknown };

describe('isValidMod11', () => {
    it.each(['0', '00', '0000', '11', '00022', '99', '110', '121', '12345678900987654321'])(
        'accepts decimal input %s with remainder zero',
        (input) => {
            expect(BigInt(input) % 11n).toBe(0n);
            expect(isValidMod11(input)).toBe(true);
        }
    );

    it.each([
        '1',
        '9',
        '10',
        '12',
        '21',
        '23',
        '98',
        '100',
        '122',
        '9007199254740993',
        '12345678901234567890',
    ])('rejects decimal input %s with a nonzero remainder', (input) => {
        expect(BigInt(input) % 11n).not.toBe(0n);
        expect(isValidMod11(input)).toBe(false);
    });

    it.each([
        { name: 'small integers', multiplier: 0n },
        { name: 'ordinary decimal values', multiplier: 123456789n },
        { name: 'integers above the safe Number range', multiplier: 9007199254740993n },
        { name: 'very large integers', multiplier: BigInt('1234567890'.repeat(100)) },
    ])('accepts only remainder zero across all 11 residues for $name', ({ multiplier }) => {
        for (let remainder = 0n; remainder < 11n; remainder++) {
            const input = (multiplier * 11n + remainder).toString();
            expect(isValidMod11(input), input).toBe(remainder === 0n);
            expect(isValidMod11('00000' + input), input).toBe(remainder === 0n);
        }
    });

    it.each([1, 2, 3, 8, 9, 10, 15, 16, 17, 127, 128, 1000])(
        'matches exact arithmetic for inputs starting at length %i',
        (length) => {
            const base = BigInt('1' + '0'.repeat(length - 1));
            for (let offset = 0n; offset < 100n; offset++) {
                const input = (base + offset).toString();
                expect(isValidMod11(input), input).toBe(BigInt(input) % 11n === 0n);
            }
        }
    );

    it('agrees with an independent alternating-digit-sum divisibility rule', () => {
        for (let length = 1; length <= 64; length++) {
            const input = Array.from({ length }, (_, index) =>
                String((index * 7 + length) % 10)
            ).join('');
            const alternatingSum = [...input].reduce(
                (sum, digit, index) => sum + (index % 2 === 0 ? BigInt(digit) : -BigInt(digit)),
                0n
            );
            expect(isValidMod11(input), input).toBe(alternatingSum % 11n === 0n);
        }
    });

    it('handles long decimal strings without a length cap or whole-number conversion', () => {
        const input = '0'.repeat(10000) + '121';
        expect(isValidMod11(input)).toBe(true);
        expect(isValidMod11('0'.repeat(10000))).toBe(true);
        expect(isValidMod11('0'.repeat(10000) + '1')).toBe(false);
        expect(isValidMod11('9'.repeat(10000))).toBe(BigInt('9'.repeat(10000)) % 11n === 0n);
        expect(input).toBe('0'.repeat(10000) + '121');
    });

    it('checks decimal divisibility independently of weighted ISBN and hybrid MOD 11,10 rules', () => {
        expect(isValidIsbn10('0306406152')).toBe(true);
        expect(isValidMod11('0306406152')).toBe(false);
        expect(iso7064Mod11_10('794623')).toBe(1);
        expect(isValidMod11('794623')).toBe(false);
    });

    it.each([
        { name: 'an empty string', value: '' },
        { name: 'only spaces', value: '   ' },
        { name: 'only hyphens', value: '---' },
        { name: 'an X check character', value: '123456789X' },
        { name: 'a lowercase x check character', value: '123456789x' },
        { name: 'a label prefix', value: 'ID:22' },
        { name: 'a grouping separator', value: '00 22' },
        { name: 'a hyphen separator', value: '00-22' },
        { name: 'a plus sign', value: '+22' },
        { name: 'a negative sign', value: '-22' },
        { name: 'a decimal point', value: '22.0' },
        { name: 'exponent notation', value: '22e0' },
        { name: 'a hexadecimal prefix', value: '0x16' },
        { name: 'a binary prefix', value: '0b10110' },
        { name: 'an octal prefix', value: '0o26' },
    ])('rejects $name without scheme conversion or normalization', ({ value }) => {
        expect(isValidMod11(value)).toBe(false);
    });

    it.each([
        { name: 'a hyphen', character: '-' },
        { name: 'a zero-width space', character: '\u200b' },
        { name: 'a null character', character: '\u0000' },
        { name: 'an uppercase letter', character: 'A' },
        { name: 'a lowercase letter', character: 'a' },
        { name: 'an X check character', character: 'X' },
        { name: 'an underscore', character: '_' },
        { name: 'a plus sign', character: '+' },
        { name: 'a period', character: '.' },
        { name: 'a slash', character: '/' },
        { name: 'a Unicode dash', character: '\u2013' },
        { name: 'a full-width digit', character: '１' },
        { name: 'an Arabic-Indic digit', character: '١' },
        { name: 'an extended Arabic-Indic digit', character: '۱' },
        { name: 'a lone surrogate', character: '\ud800' },
        { name: 'an emoji', character: '💻' },
    ])('rejects $name in every position without normalization', ({ character }) => {
        const input = '12345678900987654321';
        for (let position = 0; position < input.length; position++) {
            const candidate = input.slice(0, position) + character + input.slice(position + 1);
            expect(isValidMod11(candidate), JSON.stringify(candidate)).toBe(false);
        }
        expect(isValidMod11(character + input)).toBe(false);
        expect(isValidMod11(input + character)).toBe(false);
    });

    it.each<RuntimeMod11Case>([
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'a number', value: 22 },
        { name: 'a bigint', value: 22n },
        { name: 'a boolean', value: true },
        { name: 'NaN', value: NaN },
        { name: 'Infinity', value: Infinity },
        { name: 'a Symbol', value: Symbol('mod11') },
        { name: 'a plain object', value: {} },
        { name: 'an empty array', value: [] },
        { name: 'a string array', value: ['22'] },
        { name: 'a boxed string', value: new String('22') },
    ])('returns false for the non-string runtime input $name', ({ value }) => {
        expect(Reflect.apply(isValidMod11, undefined, [value])).toBe(false);
    });

    it('does not access non-string input properties or invoke conversion methods', () => {
        const conversion = vi.fn(() => {
            throw new Error('Unexpected conversion');
        });
        const input = {
            [Symbol.toPrimitive]: conversion,
            get length() {
                return conversion();
            },
        };
        expect(Reflect.apply(isValidMod11, undefined, [input])).toBe(false);
        expect(conversion).not.toHaveBeenCalled();
    });

    it('delegates decimal input to the existing utility with divisor 11', () => {
        const checksum = vi.spyOn(decimalModulusUtility, 'decimalModulus');
        expect(isValidMod11('00022')).toBe(true);
        expect(checksum).toHaveBeenCalledExactlyOnceWith('00022', 11);
    });

    it('returns consistent results across repeated calls', () => {
        for (let call = 0; call < 3; call++) {
            expect(isValidMod11('00022')).toBe(true);
            expect(isValidMod11('12')).toBe(false);
            expect(isValidMod11('22X')).toBe(false);
        }
    });

    it('exports a plain boolean primitive from the package entry point', () => {
        expect(publicIsValidMod11).toBe(isValidMod11);
        expect(publicIsValidMod11('22')).toBe(true);
        expect(publicIsValidMod11('12')).toBe(false);
        expectTypeOf(publicIsValidMod11).toEqualTypeOf<(input: string) => boolean>();
    });
});

describe('isValidMod11 input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from input',
        (whitespace) => {
            const value = '11';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidMod11(candidate)).toBe(true);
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
        ['11'],
        new String('11'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string input (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidMod11, undefined, [value])).toBe(false);
    });
});
