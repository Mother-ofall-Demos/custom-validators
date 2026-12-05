import { describe, expect, expectTypeOf, it } from 'vitest';
import { isValidPhone as publicIsValidPhone } from '../../../index.ts';
import { isValidPhone } from './is-valid-phone.validator.ts';

type RuntimePhoneCase = { name: string; value: unknown };
type ThrowingPhoneCase = { name: string; createInput: (error: Error) => unknown };

const PHONE = '+12025550123';

describe('isValidPhone', () => {
    it.each(['10', '12', '99', '100', '101', '12025550123', '123456789012345', '999999999999999'])(
        'accepts %s with or without a leading plus',
        (digits) => {
            expect(isValidPhone(digits)).toBe(true);
            expect(isValidPhone('+' + digits)).toBe(true);
        }
    );

    it.each([0, 1, 2, 3, 14, 15, 16, 17, 1000])(
        'requires 2–15 digits for an input of length %i, excluding the optional plus',
        (length) => {
            const digits = '1'.repeat(length);
            for (const prefix of ['', '+']) {
                expect(isValidPhone(prefix + digits)).toBe(length >= 2 && length <= 15);
            }
        }
    );

    it('accepts every nonzero ASCII first digit at the minimum and maximum lengths', () => {
        for (const firstDigit of '123456789') {
            for (const prefix of ['', '+']) {
                expect(isValidPhone(prefix + firstDigit + '0')).toBe(true);
                expect(isValidPhone(prefix + firstDigit + '0'.repeat(14))).toBe(true);
            }
        }
    });

    it('accepts every ASCII digit, including zero, after the first digit', () => {
        for (const digit of '0123456789') {
            for (const prefix of ['', '+']) {
                expect(isValidPhone(prefix + '1' + digit)).toBe(true);
                expect(isValidPhone(prefix + '1' + digit.repeat(14))).toBe(true);
            }
        }
    });

    it.each([2, 3, 7, 14, 15])('rejects a leading zero in %i-digit input', (length) => {
        for (const prefix of ['', '+']) {
            expect(isValidPhone(prefix + '0' + '1'.repeat(length - 1))).toBe(false);
            expect(isValidPhone(prefix + '0'.repeat(length))).toBe(false);
        }
    });

    it.each([
        '',
        '+',
        '0',
        '+0',
        '1',
        '+1',
        '++12345',
        '123+45',
        '12345+',
        '-12345',
        '+-12345',
        '0012025550123',
        '+0012025550123',
        'tel:+12025550123',
        'phone:12025550123',
        '+1 (202) 555 0123',
        '(202)5550123',
        '1202.555.0123',
        '12025550123x67',
        '12025550123;ext=67',
        '12025550123#67',
        '12.3',
        '1e10',
        'abc12345',
        '12345abc',
    ])('rejects unsupported formatting in %j without normalization', (phone) => {
        expect(isValidPhone(phone)).toBe(false);
    });

    it.each([
        { name: 'a space', character: ' ' },
        { name: 'a tab', character: '\t' },
        { name: 'a newline', character: '\n' },
        { name: 'a carriage return', character: '\r' },
        { name: 'CRLF', character: '\r\n' },
        { name: 'a vertical tab', character: '\v' },
        { name: 'a form feed', character: '\f' },
        { name: 'a nonbreaking space', character: '\u00a0' },
        { name: 'a zero-width space', character: '\u200b' },
        { name: 'a byte-order mark', character: '\ufeff' },
        { name: 'a Unicode line separator', character: '\u2028' },
        { name: 'a Unicode paragraph separator', character: '\u2029' },
        { name: 'a null character', character: '\0' },
        { name: 'a hyphen', character: '-' },
        { name: 'an en dash', character: '–' },
        { name: 'an em dash', character: '—' },
        { name: 'a Unicode minus sign', character: '−' },
        { name: 'a fullwidth plus sign', character: '＋' },
        { name: 'an opening parenthesis', character: '(' },
        { name: 'a closing parenthesis', character: ')' },
        { name: 'a slash', character: '/' },
    ])('rejects $name before, after or inside the number', ({ character }) => {
        for (const phone of [PHONE, PHONE.slice(1)]) {
            for (const candidate of [
                character + phone,
                phone + character,
                phone.slice(0, 4) + character + phone.slice(4),
            ]) {
                expect(isValidPhone(candidate), JSON.stringify(candidate)).toBe(false);
            }
        }
    });

    it.each([
        { name: 'a fullwidth digit', character: '１' },
        { name: 'an Arabic-Indic digit', character: '١' },
        { name: 'an extended Arabic-Indic digit', character: '۱' },
        { name: 'a Devanagari digit', character: '१' },
        { name: 'a mathematical digit', character: '𝟙' },
        { name: 'a superscript digit', character: '¹' },
        { name: 'a lone surrogate', character: '\ud800' },
    ])('rejects $name in every digit position without Unicode conversion', ({ character }) => {
        const digits = '12345';
        for (let position = 0; position < digits.length; position++) {
            const candidate = digits.slice(0, position) + character + digits.slice(position + 1);
            expect(isValidPhone(candidate), candidate).toBe(false);
            expect(isValidPhone('+' + candidate), candidate).toBe(false);
        }
    });

    it('checks the supported shape without applying country or national numbering rules', () => {
        expect(isValidPhone('10')).toBe(true);
        expect(isValidPhone('+999999999999999')).toBe(true);
    });

    it.each<RuntimePhoneCase>([
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'zero', value: 0 },
        { name: 'negative zero', value: -0 },
        { name: 'a single-digit number', value: 1 },
        { name: 'a negative number', value: -12 },
        { name: 'a fractional number', value: 12.5 },
        { name: 'NaN', value: NaN },
        { name: 'infinity', value: Infinity },
        { name: 'negative infinity', value: -Infinity },
        { name: 'true', value: true },
        { name: 'false', value: false },
        { name: 'a single-digit bigint', value: 1n },
        { name: 'a sixteen-digit bigint', value: 1234567890123456n },
        { name: 'a plain object', value: {} },
        { name: 'an empty array', value: [] },
        { name: 'a multi-element array', value: [12, 34] },
        { name: 'a nonmatching boxed string', value: new String('012345') },
        { name: 'a nonmatching string-like object', value: { toString: () => 'invalid' } },
    ])('returns false when $name fails the format after runtime string conversion', ({ value }) => {
        expect(Reflect.apply(isValidPhone, undefined, [value])).toBe(false);
    });

    it.each<RuntimePhoneCase>([
        { name: 'a two-digit number', value: 12 },
        { name: 'an ordinary integer', value: 12025550123 },
        { name: 'a fifteen-digit integer', value: 999999999999999 },
        { name: 'a bigint', value: 12n },
        { name: 'a boxed number', value: new Number(12) },
        { name: 'a boxed string', value: new String(PHONE) },
        { name: 'a single-element array', value: Object.freeze([PHONE]) },
        { name: 'a string-like object', value: { toString: () => PHONE } },
        {
            name: 'an object with primitive conversion',
            value: { [Symbol.toPrimitive]: () => PHONE },
        },
        {
            name: 'an object falling back to valueOf',
            value: { toString: () => ({}), valueOf: () => PHONE },
        },
    ])('accepts $name when runtime conversion yields a matching number', ({ value }) => {
        expect(Reflect.apply(isValidPhone, undefined, [value])).toBe(true);
    });

    it.each<RuntimePhoneCase>([
        { name: 'a Symbol', value: Symbol('phone') },
        { name: 'a boxed Symbol', value: Object(Symbol('phone')) },
        { name: 'an object without conversion methods', value: Object.create(null) },
        { name: 'an object converting to a Symbol', value: { toString: () => Symbol('phone') } },
        {
            name: 'an object converting to a nonprimitive',
            value: { [Symbol.toPrimitive]: () => ({}) },
        },
    ])('throws TypeError when $name cannot be converted to a string', ({ value }) => {
        expect(() => Reflect.apply(isValidPhone, undefined, [value])).toThrow(TypeError);
    });

    it.each<ThrowingPhoneCase>([
        {
            name: 'primitive-conversion property access',
            createInput: (error) => ({
                get [Symbol.toPrimitive]() {
                    throw error;
                },
            }),
        },
        {
            name: 'primitive conversion',
            createInput: (error) => ({
                [Symbol.toPrimitive]: () => {
                    throw error;
                },
            }),
        },
        {
            name: 'a toString call',
            createInput: (error) => ({
                toString: () => {
                    throw error;
                },
            }),
        },
        {
            name: 'a valueOf fallback',
            createInput: (error) => ({
                toString: () => ({}),
                valueOf: () => {
                    throw error;
                },
            }),
        },
    ])('propagates the original error from $name', ({ createInput }) => {
        const conversionError = new Error('Cannot convert phone');
        let receivedError: unknown;
        try {
            Reflect.apply(isValidPhone, undefined, [createInput(conversionError)]);
        } catch (error) {
            receivedError = error;
        }
        expect(receivedError).toBe(conversionError);
    });

    it('accepts a frozen boxed string without changing its spelling', () => {
        const phone = Object.freeze(new String(PHONE));
        expect(Reflect.apply(isValidPhone, undefined, [phone])).toBe(true);
        expect(phone.valueOf()).toBe(PHONE);
    });

    it('returns consistent results across repeated calls', () => {
        for (let call = 0; call < 3; call++) {
            expect(isValidPhone(PHONE)).toBe(true);
            expect(isValidPhone('123456789012345')).toBe(true);
            expect(isValidPhone('0123456789')).toBe(false);
            expect(isValidPhone('')).toBe(false);
        }
    });

    it('exports a plain boolean validator from the package entry point', () => {
        expect(publicIsValidPhone).toBe(isValidPhone);
        expect(publicIsValidPhone(PHONE)).toBe(true);
        expect(publicIsValidPhone('invalid')).toBe(false);
        expectTypeOf(publicIsValidPhone).toEqualTypeOf<(phone: string) => boolean>();
        expectTypeOf(isValidPhone(PHONE)).toEqualTypeOf<boolean>();
    });
});
