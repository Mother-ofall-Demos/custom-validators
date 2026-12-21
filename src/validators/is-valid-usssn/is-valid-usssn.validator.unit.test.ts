import { describe, expect, expectTypeOf, it } from 'vitest';
import { isValidUsSsn as publicIsValidUsSsn } from '../../../index.ts';
import { isValidUsSsn } from './is-valid-usssn.validator.ts';

describe('isValidUsSsn', () => {
    // Synthetic format fixtures only; no claims about issuance or identity.
    it.each([
        '001-01-0001',
        '001-99-9999',
        '009-09-0009',
        '010-10-0010',
        '100-01-0100',
        '665-99-9999',
        '667-01-0001',
        '899-01-0001',
        '899-99-9998',
        '899-99-9999',
        '111-11-1112',
        '222-22-2221',
        '333-33-3334',
        '444-44-4445',
        '555-55-5556',
        '665-66-6666',
        '777-77-7778',
        '888-88-8889',
    ])('accepts the synthetic format example %s', (ssn) => {
        expect(isValidUsSsn(ssn)).toBe(true);
        expect(isValidUsSsn('\t ' + ssn + '\n')).toBe(true);
    });

    it.each([
        { name: 'an ASCII space', character: ' ' },
        { name: 'a tab', character: '\t' },
        { name: 'a newline', character: '\n' },
        { name: 'a vertical tab', character: '\v' },
        { name: 'a form feed', character: '\f' },
        { name: 'a carriage return', character: '\r' },
        { name: 'a nonbreaking space', character: '\u00a0' },
        { name: 'an Ogham space mark', character: '\u1680' },
        { name: 'an en quad', character: '\u2000' },
        { name: 'an em quad', character: '\u2001' },
        { name: 'an en space', character: '\u2002' },
        { name: 'an em space', character: '\u2003' },
        { name: 'a three-per-em space', character: '\u2004' },
        { name: 'a four-per-em space', character: '\u2005' },
        { name: 'a six-per-em space', character: '\u2006' },
        { name: 'a figure space', character: '\u2007' },
        { name: 'a punctuation space', character: '\u2008' },
        { name: 'a thin space', character: '\u2009' },
        { name: 'a hair space', character: '\u200a' },
        { name: 'a line separator', character: '\u2028' },
        { name: 'a paragraph separator', character: '\u2029' },
        { name: 'a narrow nonbreaking space', character: '\u202f' },
        { name: 'a medium mathematical space', character: '\u205f' },
        { name: 'an ideographic space', character: '\u3000' },
        { name: 'a byte-order mark', character: '\ufeff' },
    ])('trims $name from either end before validating', ({ character }) => {
        expect(isValidUsSsn(character + '001-01-0001')).toBe(true);
        expect(isValidUsSsn('001-01-0001' + character)).toBe(true);
        expect(isValidUsSsn(character + '001-01-0001' + character)).toBe(true);
        expect(isValidUsSsn(character.repeat(3))).toBe(false);
    });

    it.each([' ', '\t', '\n', '\r', '\u00a0', '\ufeff', '\u2028'])(
        'rejects inserted internal whitespace %j rather than removing it',
        (character) => {
            const original = '001-01-0001';
            for (let position = 1; position < original.length; position++) {
                const candidate =
                    original.slice(0, position) + character + original.slice(position);

                expect(isValidUsSsn(candidate), `position ${position}`).toBe(false);
            }
        }
    );

    it.each([
        { name: 'a zero-width space', character: '\u200b' },
        { name: 'a next-line character', character: '\u0085' },
        { name: 'a Mongolian vowel separator', character: '\u180e' },
        { name: 'a null character', character: '\u0000' },
    ])('does not trim $name at either end', ({ character }) => {
        expect(isValidUsSsn(character + '001-01-0001')).toBe(false);
        expect(isValidUsSsn('001-01-0001' + character)).toBe(false);
    });

    it('checks every three-digit first group against the implemented exclusions', () => {
        const excluded = new Set(['000', '666']);
        for (let value = 900; value <= 999; value++) {
            excluded.add(String(value));
        }

        for (let value = 0; value <= 999; value++) {
            const firstGroup = String(value).padStart(3, '0');
            const ssn = firstGroup + '-12-3456';

            expect(isValidUsSsn(ssn), ssn).toBe(!excluded.has(firstGroup));
        }
    });

    it('accepts every nonzero two-digit second group and rejects 00', () => {
        for (let value = 0; value <= 99; value++) {
            const ssn = '001-' + String(value).padStart(2, '0') + '-0001';

            expect(isValidUsSsn(ssn), ssn).toBe(value !== 0);
        }
    });

    it.each(['0001', '0002', '0009', '0010', '0099', '0100', '0999', '1000', '9998', '9999'])(
        'accepts the nonzero four-digit third group %s without a checksum',
        (thirdGroup) => {
            expect(isValidUsSsn('001-01-' + thirdGroup)).toBe(true);
        }
    );

    it.each(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'])(
        'rejects all nine digits equal to %s',
        (digit) => {
            const ssn = digit.repeat(3) + '-' + digit.repeat(2) + '-' + digit.repeat(4);

            expect(isValidUsSsn(ssn)).toBe(false);
        }
    );

    it.each([
        { name: 'an empty string', value: '' },
        { name: 'one digit', value: '0' },
        { name: 'nine unhyphenated digits', value: '001010001' },
        { name: 'a missing leading zero', value: '01-01-0001' },
        { name: 'an extra leading zero', value: '0001-01-0001' },
        { name: 'two complete inputs', value: '001-01-0001001-01-0001' },
        { name: 'a long digit string', value: '0'.repeat(1000) },
        { name: 'only spaces', value: '           ' },
        { name: 'a zero first group', value: '000-01-0001' },
        { name: 'the excluded 666 first group', value: '666-01-0001' },
        { name: 'the 900 first-group boundary', value: '900-01-0001' },
        { name: 'the 999 first-group boundary', value: '999-01-0001' },
        { name: 'a zero second group', value: '001-00-0001' },
        { name: 'a zero third group', value: '001-01-0000' },
        { name: 'a short first group and long second group', value: '01-001-0001' },
        { name: 'a long first group and short second group', value: '0001-1-0001' },
        { name: 'a long second group and short third group', value: '001-001-001' },
        { name: 'a short second group and long third group', value: '001-1-00001' },
        { name: 'a three-digit second group', value: '001-100-0001' },
        { name: 'a five-digit third group', value: '001-01-10000' },
        { name: 'a shifted first hyphen', value: '00-101-0001' },
        { name: 'a shifted second hyphen', value: '001-010-001' },
        { name: 'a prefix', value: 'US001-01-0001' },
        { name: 'a repeated hyphen', value: '001--01-0001' },
        { name: 'a missing hyphen', value: '00101-0001' },
    ])('rejects $name even after surrounding whitespace is trimmed', ({ value }) => {
        expect(isValidUsSsn(value)).toBe(false);
        expect(isValidUsSsn('\t ' + value + '\u00a0\n')).toBe(false);
    });

    it.each([
        { name: 'a lowercase letter', character: 'a' },
        { name: 'an uppercase letter', character: 'A' },
        { name: 'an exponent marker', character: 'e' },
        { name: 'a plus sign', character: '+' },
        { name: 'an extra hyphen', character: '-' },
        { name: 'a decimal point', character: '.' },
        { name: 'an underscore', character: '_' },
        { name: 'an ASCII space', character: ' ' },
        { name: 'a tab', character: '\t' },
        { name: 'a newline', character: '\n' },
        { name: 'a carriage return', character: '\r' },
        { name: 'a nonbreaking space', character: '\u00a0' },
        { name: 'a byte-order mark', character: '\ufeff' },
        { name: 'a zero-width space', character: '\u200b' },
        { name: 'a null character', character: '\u0000' },
        { name: 'a full-width digit', character: '\uff10' },
        { name: 'an Arabic-Indic digit', character: '\u0660' },
        { name: 'a Devanagari digit', character: '\u0966' },
        { name: 'a superscript digit', character: '\u2070' },
        { name: 'a lone surrogate', character: '\ud800' },
    ])('rejects $name in every digit position', ({ character }) => {
        const original = '001-01-0001';
        for (const position of [0, 1, 2, 4, 5, 7, 8, 9, 10]) {
            const candidate =
                original.slice(0, position) + character + original.slice(position + 1);

            expect(isValidUsSsn(candidate), `position ${position}`).toBe(false);
        }
    });

    it.each([
        { name: 'a digit', character: '0' },
        { name: 'a letter', character: 'a' },
        { name: 'a space', character: ' ' },
        { name: 'a tab', character: '\t' },
        { name: 'a newline', character: '\n' },
        { name: 'an underscore', character: '_' },
        { name: 'a slash', character: '/' },
        { name: 'an en dash', character: '\u2013' },
        { name: 'a minus sign', character: '\u2212' },
        { name: 'a full-width hyphen', character: '\uff0d' },
        { name: 'a nonbreaking space', character: '\u00a0' },
    ])('rejects $name instead of either ASCII hyphen', ({ character }) => {
        const original = '001-01-0001';
        for (const position of [3, 6]) {
            const candidate =
                original.slice(0, position) + character + original.slice(position + 1);

            expect(isValidUsSsn(candidate), `position ${position}`).toBe(false);
        }
    });

    it('preserves leading zeros and the original input', () => {
        const ssn = '001-01-0001';

        expect(isValidUsSsn(ssn)).toBe(true);
        expect(ssn).toBe('001-01-0001');
        expect(isValidUsSsn(ssn.slice(1))).toBe(false);
    });

    it('accepts mixed surrounding whitespace without changing the original string', () => {
        const ssn = ' \t\n\u00a0001-01-0001\ufeff\r ';

        expect(isValidUsSsn(ssn)).toBe(true);
        expect(ssn).toBe(' \t\n\u00a0001-01-0001\ufeff\r ');
    });

    it('accepts a string and returns a plain boolean', () => {
        expectTypeOf(isValidUsSsn).toEqualTypeOf<(ssn: string) => boolean>();
    });

    it('exposes the same validator through the package entry point', () => {
        expect(publicIsValidUsSsn).toBe(isValidUsSsn);
        expectTypeOf(publicIsValidUsSsn).toEqualTypeOf<(ssn: string) => boolean>();
        expect(publicIsValidUsSsn('001-01-0001')).toBe(true);
        expect(publicIsValidUsSsn('\t001-01-0001\n')).toBe(true);
        expect(publicIsValidUsSsn('001- 01-0001')).toBe(false);
        expect(publicIsValidUsSsn('001-00-0001')).toBe(false);
    });
});

describe('isValidUsSsn input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from ssn',
        (whitespace) => {
            const value = '001-01-0001';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidUsSsn(candidate)).toBe(true);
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
        ['001-01-0001'],
        new String('001-01-0001'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string ssn (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidUsSsn, undefined, [value])).toBe(false);
    });
});
