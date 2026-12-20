import { describe, expect, it } from 'vitest';
import { normalizeString } from './normalize-string.utility.ts';

describe('normalizeString', () => {
    it.each([
        '\u0009',
        '\u000a',
        '\u000b',
        '\u000c',
        '\u000d',
        '\u0020',
        '\u00a0',
        '\u1680',
        '\u2000',
        '\u2001',
        '\u2002',
        '\u2003',
        '\u2004',
        '\u2005',
        '\u2006',
        '\u2007',
        '\u2008',
        '\u2009',
        '\u200a',
        '\u2028',
        '\u2029',
        '\u202f',
        '\u205f',
        '\u3000',
        '\ufeff',
    ])(
        'removes surrounding ECMAScript whitespace %j while preserving the interior',
        (whitespace) => {
            expect(normalizeString(whitespace + '00a' + whitespace)).toBe('00a');
            expect(normalizeString('00' + whitespace + 'a')).toBe('00' + whitespace + 'a');
            expect(normalizeString(whitespace)).toBe('');
        }
    );

    it.each(['\u0000', '\u0085', '\u180e', '\u200b', '\u200c', '\u200d'])(
        'preserves non-whitespace characters %j at either end',
        (character) => {
            expect(normalizeString(character + '001' + character)).toBe(
                character + '001' + character
            );
        }
    );

    it('preserves empty strings, case, punctuation, leading zeros and Unicode spelling', () => {
        expect(normalizeString('')).toBe('');
        expect(normalizeString(' 00Ab-c_e\u0301 ')).toBe('00Ab-c_e\u0301');
    });

    it.each([
        undefined,
        null,
        0,
        0n,
        false,
        Symbol('text'),
        [],
        new String('text'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce');
            },
            get trim() {
                throw new Error('Must not read methods');
            },
        },
    ])('returns null for non-string input (case %#) without accessing it', (value) => {
        expect(normalizeString(value)).toBeNull();
    });
});
