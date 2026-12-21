import { describe, expect, it } from 'vitest';
import { isValidCreditCardNumber } from './is-valid-credit-card-number.validator.ts';

describe('isValidCreditCardNumber', () => {
    it.each([
        { name: 'a Visa test number', value: '4111111111111111' },
        { name: 'a Mastercard test number', value: '5555555555554444' },
        { name: 'a Discover test number', value: '6011111111111117' },
        { name: 'digits whose doubled value stays below ten', value: '2222222222222224' },
        { name: 'digits whose doubled value exceeds nine', value: '9999999999999995' },
        { name: 'leading zeros', value: '0000000000000018' },
        { name: 'all zeros, which satisfy the checksum', value: '0000000000000000' },
        { name: 'space-separated groups', value: '4111 1111 1111 1111' },
        { name: 'hyphen-separated groups', value: '5555-5555-5555-4444' },
        { name: 'mixed and repeated separators', value: '6011 - 1111--1111  1117' },
        { name: 'leading and trailing separators', value: ' --4111111111111111-- ' },
        { name: 'separators between individual digits', value: '4-1 1-1 1-1 1-1 1-1 1-1 1-1 1-1' },
    ])('accepts $name', ({ value }) => {
        expect(isValidCreditCardNumber(value)).toBe(true);
    });

    it.each([
        { name: 'an empty string', value: '' },
        { name: 'only spaces and hyphens', value: ' -- - ' },
        { name: 'a single digit', value: '0' },
        { name: 'a 13-digit number with a valid checksum', value: '4222222222222' },
        { name: 'a 15-digit number with a valid checksum', value: '378282246310005' },
        { name: '17 digits', value: '41111111111111111' },
        { name: 'a 19-digit number with a valid checksum', value: '4000000000000000006' },
        { name: 'too few digits after removing separators', value: '4111-1111-1111-111' },
        { name: 'too many digits after removing separators', value: '4111 1111 1111 11111' },
        { name: 'an incorrect check digit', value: '4111111111111112' },
        { name: 'an incorrect checksum with hyphens', value: '5555-5555-5555-4445' },
        { name: 'an incorrect checksum with spaces', value: '6011 1111 1111 1118' },
        { name: 'a changed digit in a doubled position', value: '5111111111111111' },
        { name: 'a changed digit in an undoubled position', value: '4211111111111111' },
        { name: 'a letter at the start', value: 'a111111111111111' },
        { name: 'a letter at the end', value: '411111111111111a' },
        { name: 'a decimal point', value: '41111111111111.1' },
        { name: 'a plus sign', value: '+111111111111111' },
        { name: 'a slash', value: '4111/1111/1111/1111' },
        { name: 'a tab that must not become zero', value: '000000000000000\t' },
        { name: 'a newline that must not become zero', value: '000000000000000\n' },
        { name: 'a nonbreaking space that must not become zero', value: '000000000000000\u00a0' },
        { name: 'a Unicode dash', value: '000000000000000\u2013' },
        { name: 'full-width Unicode digits', value: '４１１１１１１１１１１１１１１１' },
        { name: 'Arabic-Indic digits', value: '٤١١١١١١١١١١١١١١١' },
    ])('rejects $name', ({ value }) => {
        expect(isValidCreditCardNumber(value)).toBe(false);
    });
});

describe('isValidCreditCardNumber input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from cardNumber',
        (whitespace) => {
            const value = '4111111111111111';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidCreditCardNumber(candidate)).toBe(true);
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
        ['4111111111111111'],
        new String('4111111111111111'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string cardNumber (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidCreditCardNumber, undefined, [value])).toBe(false);
    });
});
