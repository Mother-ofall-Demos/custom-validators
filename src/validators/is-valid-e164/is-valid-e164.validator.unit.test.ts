import { describe, expect, it } from 'vitest';
import { isValidE164 } from './is-valid-e164.validator.ts';

describe('isValidE164', () => {
    it.each([
        { name: 'the two-digit minimum', digits: '10' },
        { name: 'a number with internal zeros', digits: '12025550123' },
        { name: 'the fifteen-digit maximum', digits: '987654321012345' },
    ])('accepts $name with or without a leading plus', ({ digits }) => {
        expect(isValidE164(digits)).toBe(true);
        expect(isValidE164(`+${digits}`)).toBe(true);
    });

    it.each([
        { name: 'no digits', digits: '' },
        { name: 'a single digit', digits: '1' },
        { name: 'sixteen digits', digits: '1234567890123456' },
        { name: 'a leading zero', digits: '0123456789' },
        { name: 'an international dialing prefix of 00', digits: '0012025550123' },
    ])('rejects $name with or without a leading plus', ({ digits }) => {
        expect(isValidE164(digits)).toBe(false);
        expect(isValidE164(`+${digits}`)).toBe(false);
    });

    it.each([
        { name: 'a duplicate plus', value: '++12025550123' },
        { name: 'an embedded plus', value: '1202+5550123' },
        { name: 'embedded spaces', value: '+1 202 555 0123' },
        { name: 'hyphens', value: '+1-202-555-0123' },
        { name: 'parentheses', value: '+1(202)5550123' },
        { name: 'an extension', value: '+12025550123x4' },
        { name: 'a fullwidth plus', value: '＋12025550123' },
        { name: 'a non-ASCII first digit', value: '+１2025550123' },
        { name: 'a non-ASCII final digit', value: '+1202555012٣' },
    ])('rejects $name', ({ value }) => {
        expect(isValidE164(value)).toBe(false);
    });
});

describe('isValidE164 input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from value',
        (whitespace) => {
            const value = '+12025550123';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidE164(candidate)).toBe(true);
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
        ['+12025550123'],
        new String('+12025550123'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string value (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidE164, undefined, [value])).toBe(false);
    });
});
