import { describe, expect, it } from 'vitest';
import { isValidIban } from './is-valid-iban.validator.ts';

describe('isValidIban', () => {
    it.each([
        { name: 'a German IBAN', value: 'DE89370400440532013000' },
        { name: 'an Austrian IBAN', value: 'AT611904300234573201' },
        { name: 'a Belgian IBAN', value: 'BE68539007547034' },
        { name: 'a Swiss IBAN', value: 'CH9300762011623852957' },
        { name: 'a Spanish IBAN', value: 'ES9121000418450200051332' },
        { name: 'a Greek IBAN', value: 'GR1601101250000000012300695' },
        { name: 'a Norwegian IBAN with the shortest supported length', value: 'NO9386011117947' },
        { name: 'a British IBAN with letters in its bank code', value: 'GB82WEST12345698765432' },
        { name: 'a Dutch IBAN with letters in its bank code', value: 'NL91ABNA0417164300' },
        {
            name: 'a French IBAN with a letter in its account number',
            value: 'FR1420041010050500013M02606',
        },
        {
            name: 'a Maltese IBAN with the longest supported length',
            value: 'MT84MALT011000012345MTLCAST001S',
        },
        { name: 'a lowercase country code', value: 'de89370400440532013000' },
        { name: 'lowercase bank-code letters', value: 'gb82west12345698765432' },
        { name: 'mixed-case letters', value: 'gB82wEsT12345698765432' },
        { name: 'space-separated groups', value: 'DE89 3704 0044 0532 0130 00' },
        { name: 'hyphen-separated groups', value: 'DE89-3704-0044-0532-0130-00' },
        { name: 'mixed and repeated separators', value: 'DE89 -- 3704  0044-0532--0130 00' },
        { name: 'leading and trailing separators', value: ' --DE89370400440532013000-- ' },
        {
            name: 'separators inside the country code and check digits',
            value: 'D-E 8-9 370400440532013000',
        },
        {
            name: 'separators and mixed-case bank-code letters',
            value: 'gB82 wEsT-1234 5698 7654 32',
        },
    ])('accepts $name', ({ value }) => {
        expect(isValidIban(value)).toBe(true);
    });

    it.each([
        { name: 'an empty string', value: '' },
        { name: 'only spaces and hyphens', value: ' -- - ' },
        { name: 'one character', value: 'D' },
        { name: 'only a country code', value: 'DE' },
        { name: 'a country code and one check digit', value: 'DE8' },
        { name: 'fewer than four characters after removing separators', value: 'D-E 8-' },
        { name: 'a country code and check digits without an account', value: 'DE89' },
        { name: 'an unknown country code', value: 'ZZ89370400440532013000' },
        { name: 'a numeric country code', value: '1289370400440532013000' },
        { name: 'an all-zero string', value: '0000000000000000' },
        { name: 'a country code with a non-ASCII letter', value: '\u00c989370400440532013000' },
        { name: 'one missing account digit', value: 'DE8937040044053201300' },
        { name: 'one extra account digit', value: 'DE893704004405320130000' },
        {
            name: 'too few characters after removing separators',
            value: 'DE89 3704 0044 0532 0130 0',
        },
        {
            name: 'too many characters after removing separators',
            value: 'DE89-3704-0044-0532-0130-000',
        },
        { name: 'a valid checksum with the wrong country length', value: 'BE5400000000000' },
        { name: 'an incorrect check digit', value: 'DE88370400440532013000' },
        { name: 'a changed account digit', value: 'DE89370400440532013001' },
        { name: 'an incorrect checksum with spaces', value: 'DE89 3704 0044 0532 0130 01' },
        { name: 'an incorrect checksum with bank-code letters', value: 'GB83WEST12345698765432' },
        { name: 'letters instead of check digits', value: 'DEAB370400440532013000' },
        { name: 'a letter instead of the second check digit', value: 'DE8A370400440532013000' },
        {
            name: 'a letter in the check digits that would pass the checksum',
            value: 'DET9370400440532013000',
        },
        {
            name: 'a decimal point that would pass a partial numeric parse',
            value: 'DE663.0400440532013000',
        },
        {
            name: 'a plus sign that would pass a partial numeric parse',
            value: 'DE63+70400440532013000',
        },
        {
            name: 'a slash that would pass a partial numeric parse',
            value: 'DE663/0400440532013000',
        },
        { name: 'a tab that would pass a partial numeric parse', value: 'DE63\t70400440532013000' },
        {
            name: 'a newline that would pass a partial numeric parse',
            value: 'DE63\n70400440532013000',
        },
        {
            name: 'a nonbreaking space that would pass a partial numeric parse',
            value: 'DE63\u00a070400440532013000',
        },
        {
            name: 'a trailing newline at the expected country length',
            value: 'DE8937040044053201300\n',
        },
        { name: 'a Unicode dash', value: 'DE8937040044053201300\u2013' },
        { name: 'full-width Unicode check digits', value: 'DE\uff18\uff19370400440532013000' },
        {
            name: 'an Arabic-Indic digit that would pass a partial numeric parse',
            value: 'DE663\u06600400440532013000',
        },
        {
            name: 'a non-ASCII letter that uppercases to an ASCII letter',
            value: 'GB82WE\u017fT12345698765432',
        },
    ])('rejects $name', ({ value }) => {
        expect(isValidIban(value)).toBe(false);
    });
});

describe('isValidIban input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from iban',
        (whitespace) => {
            const value = 'DE89370400440532013000';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidIban(candidate)).toBe(true);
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
        ['DE89370400440532013000'],
        new String('DE89370400440532013000'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string iban (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidIban, undefined, [value])).toBe(false);
    });
});
