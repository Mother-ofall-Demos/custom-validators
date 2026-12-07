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
        { name: 'a leading space', value: ' +12025550123' },
        { name: 'a trailing newline', value: '+12025550123\n' },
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

    it.each<{ name: string; value: unknown; expected: boolean }>([
        { name: 'a matching number', value: 12025550123, expected: true },
        { name: 'a fractional number', value: 12.5, expected: false },
        { name: 'a string-like object', value: { toString: () => '+12025550123' }, expected: true },
        { name: 'null', value: null, expected: false },
    ])('returns $expected after converting $name to a string', ({ value, expected }) => {
        expect(Reflect.apply(isValidE164, undefined, [value])).toBe(expected);
    });

    it.each<{ name: string; value: unknown }>([
        { name: 'a Symbol', value: Symbol('phone number') },
        { name: 'an object without conversion methods', value: Object.create(null) },
    ])('throws TypeError when given $name', ({ value }) => {
        expect(() => Reflect.apply(isValidE164, undefined, [value])).toThrow(TypeError);
    });

    it('propagates the original error from custom string conversion', () => {
        const conversionError = new Error('Cannot convert phone number');
        const value = {
            toString() {
                throw conversionError;
            },
        };

        let receivedError: unknown;
        try {
            Reflect.apply(isValidE164, undefined, [value]);
        } catch (error) {
            receivedError = error;
        }
        expect(receivedError).toBe(conversionError);
    });
});
