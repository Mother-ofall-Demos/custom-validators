import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import { isValidMod97 as publicIsValidMod97 } from '../../../index.ts';
import * as mod97Utility from '../../utilities/mod-97/mod-97.utility.ts';
import { isValidMod97 } from './is-valid-mod97.validator.ts';

type RuntimeMod97Case = { name: string; value: unknown };

describe('isValidMod97', () => {
    it.each(['1', '01', '0001', '98', '00098', '195', '292', '370400440532013000131489'])(
        'accepts decimal input %s with remainder one',
        (input) => {
            expect(BigInt(input) % 97n).toBe(1n);
            expect(isValidMod97(input)).toBe(true);
        }
    );

    it.each([
        '0',
        '00',
        '0000',
        '2',
        '9',
        '96',
        '97',
        '99',
        '194',
        '123456789',
        '9007199254740993',
    ])('rejects decimal input %s with a remainder other than one', (input) => {
        expect(BigInt(input) % 97n).not.toBe(1n);
        expect(isValidMod97(input)).toBe(false);
    });

    it.each([
        { name: 'small integers', multiplier: 0n },
        { name: 'multiple chunks', multiplier: 123456789n },
        { name: 'integers above the safe Number range', multiplier: 9007199254740993n },
        { name: 'very large integers', multiplier: BigInt('1234567890'.repeat(100)) },
    ])('accepts only remainder one across all 97 residues for $name', ({ multiplier }) => {
        for (let remainder = 0n; remainder < 97n; remainder++) {
            const input = (multiplier * 97n + remainder).toString();
            expect(isValidMod97(input), input).toBe(remainder === 1n);
            expect(isValidMod97('00000' + input), input).toBe(remainder === 1n);
        }
    });

    it.each([1, 2, 3, 8, 9, 10, 15, 16, 17, 22, 23, 24, 30, 31, 32, 127, 128, 1000])(
        'matches exact arithmetic for inputs starting at length %i around utility chunk boundaries',
        (length) => {
            const base = BigInt('1' + '0'.repeat(length - 1));
            for (let offset = 0n; offset < 100n; offset++) {
                const input = (base + offset).toString();
                expect(isValidMod97(input), input).toBe(BigInt(input) % 97n === 1n);
            }
        }
    );

    it('handles long zero-filled chunks without losing leading zeros or imposing a length cap', () => {
        const input = '0'.repeat(10000) + '98';
        expect(isValidMod97(input)).toBe(true);
        expect(isValidMod97('0'.repeat(10000))).toBe(false);
        expect(isValidMod97('9'.repeat(10000))).toBe(BigInt('9'.repeat(10000)) % 97n === 1n);
        expect(input).toBe('0'.repeat(10000) + '98');
    });

    it.each([
        { name: 'an empty string', value: '' },
        { name: 'only spaces', value: '   ' },
        { name: 'only hyphens', value: '---' },
        { name: 'a complete IBAN', value: 'DE89370400440532013000' },
        { name: 'a complete LEI with letters', value: '529900T8BM49AURSDO55' },
        { name: 'a grouping separator', value: '000 98' },
        { name: 'a hyphen separator', value: '000-98' },
        { name: 'a plus sign', value: '+1' },
        { name: 'a negative sign', value: '-1' },
        { name: 'a decimal point', value: '1.0' },
        { name: 'exponent notation', value: '1e0' },
        { name: 'a hexadecimal prefix', value: '0x1' },
        { name: 'a binary prefix', value: '0b1' },
        { name: 'an octal prefix', value: '0o1' },
    ])('rejects $name without scheme conversion or normalization', ({ value }) => {
        expect(isValidMod97(value)).toBe(false);
    });

    it.each(['1a', '+1', '98a', '01a', '970001a'])(
        'rejects malformed input %j even if the unchecked utility partially parses it as valid',
        (input) => {
            expect(mod97Utility.mod97(input)).toBe(1);
            expect(isValidMod97(input)).toBe(false);
        }
    );

    it.each([
        { name: 'a hyphen', character: '-' },
        { name: 'a zero-width space', character: '\u200b' },
        { name: 'a null character', character: '\u0000' },
        { name: 'an uppercase letter', character: 'A' },
        { name: 'a lowercase letter', character: 'a' },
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
        const input = '370400440532013000131489';
        for (let position = 0; position < input.length; position++) {
            const candidate = input.slice(0, position) + character + input.slice(position + 1);
            expect(isValidMod97(candidate), JSON.stringify(candidate)).toBe(false);
        }
        expect(isValidMod97(character + input)).toBe(false);
        expect(isValidMod97(input + character)).toBe(false);
    });

    it.each<RuntimeMod97Case>([
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'a number', value: 98 },
        { name: 'a bigint', value: 98n },
        { name: 'a boolean', value: true },
        { name: 'NaN', value: NaN },
        { name: 'Infinity', value: Infinity },
        { name: 'a Symbol', value: Symbol('mod97') },
        { name: 'a plain object', value: {} },
        { name: 'an empty array', value: [] },
        { name: 'a string array', value: ['98'] },
        { name: 'a boxed string', value: new String('98') },
    ])('returns false for the non-string runtime input $name', ({ value }) => {
        expect(Reflect.apply(isValidMod97, undefined, [value])).toBe(false);
    });

    it('does not access non-string input properties or invoke conversion methods', () => {
        const conversion = vi.fn(() => {
            throw new Error('Unexpected conversion');
        });
        const input = {
            [Symbol.toPrimitive]: conversion,
            get slice() {
                return conversion();
            },
        };
        expect(Reflect.apply(isValidMod97, undefined, [input])).toBe(false);
        expect(conversion).not.toHaveBeenCalled();
    });

    it('delegates valid decimal input to the existing mod97 utility', () => {
        const checksum = vi.spyOn(mod97Utility, 'mod97');
        const input = '370400440532013000131489';
        expect(isValidMod97(input)).toBe(true);
        expect(checksum).toHaveBeenCalledExactlyOnceWith(input);
    });

    it('rejects malformed input before calling the unchecked utility', () => {
        const checksum = vi.spyOn(mod97Utility, 'mod97');
        for (const input of ['', '1a', '1 1', '+1']) {
            expect(isValidMod97(input)).toBe(false);
        }
        expect(checksum).not.toHaveBeenCalled();
    });

    it('returns consistent results across repeated calls', () => {
        for (let call = 0; call < 3; call++) {
            expect(isValidMod97('00098')).toBe(true);
            expect(isValidMod97('97')).toBe(false);
            expect(isValidMod97('1a')).toBe(false);
        }
    });

    it('exports a plain boolean primitive from the package entry point', () => {
        expect(publicIsValidMod97).toBe(isValidMod97);
        expect(publicIsValidMod97('98')).toBe(true);
        expect(publicIsValidMod97('97')).toBe(false);
        expectTypeOf(publicIsValidMod97).toEqualTypeOf<(input: string) => boolean>();
    });
});

describe('isValidMod97 input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from input',
        (whitespace) => {
            const value = '1';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidMod97(candidate)).toBe(true);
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
        ['1'],
        new String('1'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string input (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidMod97, undefined, [value])).toBe(false);
    });
});
