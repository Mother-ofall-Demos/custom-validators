import { isIPv4 as isCanonicalIPv4 } from 'node:net';
import { describe, expect, expectTypeOf, it } from 'vitest';
import { isValidIPv4 } from './is-valid-ipv4.validator.ts';

const PART_POSITIONS = [0, 1, 2, 3] as const;

describe('isValidIPv4', () => {
    it.each([
        '0.0.0.0',
        '255.255.255.255',
        '192.168.1.1',
        '127.0.0.1',
        '10.0.0.1',
        '172.16.0.1',
        '169.254.1.1',
        '192.0.2.1',
    ])('accepts the ordinary decimal address %s without checking network assignment', (ip) => {
        expect(isValidIPv4(ip)).toBe(true);
    });

    it.each(PART_POSITIONS)(
        'matches an independent IPv4 parser for decimal values at part index %i',
        (index) => {
            // Node's parser is an independent oracle only for these canonical
            // decimal inputs, not for the permissive numeric forms below.
            for (let value = -1; value <= 256; value++) {
                const parts = ['0', '0', '0', '0'];
                parts[index] = String(value);
                const candidate = parts.join('.');
                expect(isValidIPv4(candidate), candidate).toBe(isCanonicalIPv4(candidate));
            }
        }
    );

    it.each([
        { name: 'leading zeros', value: '001' },
        { name: 'leading zeros before the upper boundary', value: '0255' },
        { name: 'a positive sign', value: '+1' },
        { name: 'a signed upper boundary', value: '+255' },
        { name: 'negative zero', value: '-0' },
        { name: 'a lowercase hexadecimal prefix', value: '0xFF' },
        { name: 'an uppercase hexadecimal prefix', value: '0Xff' },
        { name: 'a lowercase binary prefix', value: '0b11111111' },
        { name: 'an uppercase binary prefix', value: '0B1' },
        { name: 'a lowercase octal prefix', value: '0o377' },
        { name: 'an uppercase octal prefix', value: '0O1' },
        { name: 'integer exponent notation', value: '1e2' },
        { name: 'an uppercase exponent and positive sign', value: '1E+2' },
        { name: 'a fractional exponent value', value: '1e-1' },
        { name: 'a positive value that underflows to zero', value: '1e-999' },
        { name: 'a negative value that underflows to negative zero', value: '-1e-999' },
        { name: 'a value rounded to the upper boundary', value: '255000000000000001e-15' },
        { name: 'a part with more than three characters', value: '0'.repeat(1000) + '1' },
    ])('accepts $name in every part using the documented numeric conversion', ({ value }) => {
        for (const index of PART_POSITIONS) {
            const parts = ['1', '2', '3', '4'];
            parts[index] = value;
            const candidate = parts.join('.');
            expect(isValidIPv4(candidate), candidate).toBe(true);
        }
    });

    it.each([
        { name: 'an empty part', value: '' },
        { name: 'a negative integer', value: '-1' },
        { name: 'a negative fraction in exponent notation', value: '-1e-1' },
        { name: 'a decimal value above the upper boundary', value: '256' },
        { name: 'an exponent value above the upper boundary', value: '1e3' },
        { name: 'a hexadecimal value above the upper boundary', value: '0x100' },
        { name: 'a binary value above the upper boundary', value: '0b100000000' },
        { name: 'an octal value above the upper boundary', value: '0o400' },
        { name: 'NaN', value: 'NaN' },
        { name: 'positive infinity', value: 'Infinity' },
        { name: 'negative infinity', value: '-Infinity' },
        { name: 'a numeric value that overflows to infinity', value: '1e309' },
        { name: 'a partial numeric string', value: '1a' },
        { name: 'an incomplete exponent', value: '1e' },
        { name: 'an incomplete hexadecimal prefix', value: '0x' },
        { name: 'an invalid binary digit', value: '0b2' },
        { name: 'an invalid octal digit', value: '0o8' },
        { name: 'a plus sign without digits', value: '+' },
        { name: 'a minus sign without digits', value: '-' },
        { name: 'repeated signs', value: '--1' },
        { name: 'a sign before a hexadecimal prefix', value: '+0x10' },
        { name: 'a numeric separator', value: '1_0' },
        { name: 'a bigint suffix', value: '1n' },
        { name: 'a full-width digit', value: '１' },
        { name: 'an Arabic-Indic digit', value: '١' },
        { name: 'an extended Arabic-Indic digit', value: '۱' },
        { name: 'a Unicode minus sign', value: '−1' },
        { name: 'a zero-width space', value: '\u200b1' },
        { name: 'a former Unicode whitespace character', value: '\u180e1' },
        { name: 'a next-line character', value: '\u00851' },
        { name: 'a null character', value: '1\u0000' },
    ])('rejects $name in every part', ({ value }) => {
        for (const index of PART_POSITIONS) {
            const parts = ['1', '2', '3', '4'];
            parts[index] = value;
            const candidate = parts.join('.');
            expect(isValidIPv4(candidate), candidate).toBe(false);
        }
    });

    it.each([
        { name: 'U+0009 tab', value: '\u0009' },
        { name: 'U+000A line feed', value: '\u000a' },
        { name: 'U+000B vertical tab', value: '\u000b' },
        { name: 'U+000C form feed', value: '\u000c' },
        { name: 'U+000D carriage return', value: '\u000d' },
        { name: 'U+0020 space', value: '\u0020' },
        { name: 'U+00A0 nonbreaking space', value: '\u00a0' },
        { name: 'U+1680 ogham space mark', value: '\u1680' },
        { name: 'U+2000 en quad', value: '\u2000' },
        { name: 'U+2001 em quad', value: '\u2001' },
        { name: 'U+2002 en space', value: '\u2002' },
        { name: 'U+2003 em space', value: '\u2003' },
        { name: 'U+2004 three-per-em space', value: '\u2004' },
        { name: 'U+2005 four-per-em space', value: '\u2005' },
        { name: 'U+2006 six-per-em space', value: '\u2006' },
        { name: 'U+2007 figure space', value: '\u2007' },
        { name: 'U+2008 punctuation space', value: '\u2008' },
        { name: 'U+2009 thin space', value: '\u2009' },
        { name: 'U+200A hair space', value: '\u200a' },
        { name: 'U+2028 line separator', value: '\u2028' },
        { name: 'U+2029 paragraph separator', value: '\u2029' },
        { name: 'U+202F narrow nonbreaking space', value: '\u202f' },
        { name: 'U+205F medium mathematical space', value: '\u205f' },
        { name: 'U+3000 ideographic space', value: '\u3000' },
        { name: 'U+FEFF byte-order mark', value: '\ufeff' },
    ])('allows $name only around a nonblank numeric part', ({ value }) => {
        for (const index of PART_POSITIONS) {
            const parts = ['1', '2', '3', '4'];
            for (const part of [value + '1', '1' + value, value + '1' + value]) {
                parts[index] = part;
                const candidate = parts.join('.');
                expect(isValidIPv4(candidate), candidate).toBe(true);
            }

            parts[index] = value;
            const blankPart = parts.join('.');
            expect(isValidIPv4(blankPart), blankPart).toBe(false);

            parts[index] = '1' + value + '2';
            const interruptedNumber = parts.join('.');
            expect(isValidIPv4(interruptedNumber), interruptedNumber).toBe(false);
        }
    });

    it.each([
        { name: 'an empty string', value: '' },
        { name: 'a single part', value: '127' },
        { name: 'two parts', value: '127.1' },
        { name: 'three parts', value: '192.168.1' },
        { name: 'five parts', value: '1.2.3.4.5' },
        { name: 'a trailing period', value: '192.168.1.1.' },
        { name: 'a leading period', value: '.192.168.1.1' },
        { name: 'four empty parts', value: '...' },
        { name: 'a single integer representation', value: '3232235777' },
        { name: 'comma separators', value: '192,168,1,1' },
        { name: 'full-width periods', value: '192．168．1．1' },
        { name: 'ideographic full stops', value: '192。168。1。1' },
        { name: 'an IPv6 address', value: '::1' },
        { name: 'an IPv4-mapped IPv6 address', value: '::ffff:192.168.1.1' },
        { name: 'a URL', value: 'http://192.168.1.1' },
        { name: 'a CIDR suffix', value: '192.168.1.1/24' },
        { name: 'a port suffix', value: '192.168.1.1:80' },
        { name: 'brackets', value: '[192.168.1.1]' },
    ])('rejects $name', ({ value }) => {
        expect(isValidIPv4(value)).toBe(false);
    });

    it('leaves leading zeros and whitespace in the supplied string unchanged', () => {
        const ip = ' 001 .002.003.004 ';
        expect(isValidIPv4(ip)).toBe(true);
        expect(ip).toBe(' 001 .002.003.004 ');
    });

    it('accepts a string and returns a plain boolean', () => {
        expectTypeOf(isValidIPv4).toEqualTypeOf<(ip: string) => boolean>();
    });
});

describe('isValidIPv4 input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from ip',
        (whitespace) => {
            const value = '192.168.1.1';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidIPv4(candidate)).toBe(true);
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
        ['192.168.1.1'],
        new String('192.168.1.1'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string ip (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidIPv4, undefined, [value])).toBe(false);
    });
});
