import { describe, expect, expectTypeOf, it } from 'vitest';
import { isValidLei as publicIsValidLei } from '../../../index.ts';
import { isValidLei } from './is-valid-lei.validator.ts';

// The first fixture is GLEIF's published LEI:
// https://www.gleif.org/en/organizational-identity/lei-vlei/the-legal-entity-identifier-lei
// The remaining fixtures exercise checksum arithmetic, not registration or issuance.
const VALID_LEIS = [
    '506700GE1G29325QX363',
    '5493001KJTIIGC8Y1R12',
    '00000000000000000001',
    '00000000000000000195',
    '99999999999999999928',
    'AAAAAAAAAAAAAAAAAA26',
    'ZZZZZZZZZZZZZZZZZZ40',
    'ABCDEFGHIJKLMNOPQR30',
    'STUVWXYZ012345678929',
    '0AZ90AZ90AZ90AZ90A65',
] as const;

describe('isValidLei', () => {
    it.each(VALID_LEIS)('accepts the checksum fixture %s', (lei) => {
        expect(isValidLei(lei)).toBe(true);
    });

    it.each(VALID_LEIS)('matches exact arithmetic for all 100 check-digit pairs of %s', (lei) => {
        // Alphabet lookup avoids the production converter's character codes.
        // BigInt evaluates the full expanded number without the utility's chunks
        // or any floating-point rounding, including 36-digit alphabetic payloads.
        const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const expandedPayload = [...lei.slice(0, 18)]
            .map((character) => String(alphabet.indexOf(character)))
            .join('');
        const payloadValue = BigInt(expandedPayload) * 100n;

        for (let checkDigits = 0; checkDigits <= 99; checkDigits++) {
            const suffix = String(checkDigits).padStart(2, '0');
            const candidate = lei.slice(0, 18) + suffix;
            const expected = (payloadValue + BigInt(checkDigits)) % 97n === 1n;
            expect(isValidLei(candidate), candidate).toBe(expected);
        }
    });

    it.each(['00000000000000000001', '99999999999999999928'])(
        'rejects every single-digit substitution in numeric fixture %s',
        (lei) => {
            for (let index = 0; index < lei.length; index++) {
                for (const digit of '0123456789') {
                    if (digit === lei.charAt(index)) {
                        continue;
                    }
                    const candidate = lei.slice(0, index) + digit + lei.slice(index + 1);
                    expect(isValidLei(candidate), candidate).toBe(false);
                }
            }
        }
    );

    it.each([1, 2, 18, 19, 21, 22, 1000])(
        'rejects %i characters despite a modulo-97 remainder of one',
        (length) => {
            const candidate = '0'.repeat(length - 1) + '1';
            expect(BigInt(candidate) % 97n).toBe(1n);
            expect(isValidLei(candidate)).toBe(false);
        }
    );

    it('preserves leading zeros and leaves the supplied string unchanged', () => {
        const lei = '00000000000000000195';
        expect(isValidLei(lei)).toBe(true);
        expect(isValidLei(lei.slice(1))).toBe(false);
        expect(lei).toBe('00000000000000000195');
    });

    it.each([
        { name: 'an empty string', value: '' },
        { name: 'an all-zero checksum with remainder zero', value: '00000000000000000000' },
        { name: 'an incorrect check digit', value: '506700GE1G29325QX364' },
        { name: 'a changed payload digit', value: '506700GE1G29325QX463' },
        { name: 'an alphabetic first check character', value: '506700GE1G29325QX3A3' },
        { name: 'an alphabetic last check character', value: '506700GE1G29325QX36A' },
        { name: 'an entirely lowercase LEI', value: '506700ge1g29325qx363' },
        { name: 'a single lowercase letter', value: '506700gE1G29325QX363' },
        { name: 'a leading ASCII space', value: ' 506700GE1G29325QX363' },
        { name: 'a trailing ASCII space', value: '506700GE1G29325QX363 ' },
        { name: 'surrounding spaces', value: ' 506700GE1G29325QX363 ' },
        { name: 'an inserted space', value: '506700GE1G 29325QX363' },
        { name: 'an inserted hyphen', value: '506700GE1G-29325QX363' },
        { name: 'a leading tab', value: '\t506700GE1G29325QX363' },
        { name: 'a trailing tab', value: '506700GE1G29325QX363\t' },
        { name: 'a leading newline', value: '\n506700GE1G29325QX363' },
        { name: 'a trailing newline', value: '506700GE1G29325QX363\n' },
        { name: 'a trailing carriage return', value: '506700GE1G29325QX363\r' },
        { name: 'a trailing CRLF', value: '506700GE1G29325QX363\r\n' },
        { name: 'a trailing Unicode line separator', value: '506700GE1G29325QX363\u2028' },
        { name: 'a leading nonbreaking space', value: '\u00a0506700GE1G29325QX363' },
        { name: 'a leading byte-order mark', value: '\ufeff506700GE1G29325QX363' },
        { name: 'a full-width payload digit', value: '５06700GE1G29325QX363' },
        { name: 'an Arabic-Indic payload digit', value: '٥06700GE1G29325QX363' },
        { name: 'an extended Arabic-Indic payload digit', value: '۵06700GE1G29325QX363' },
        { name: 'a full-width payload letter', value: '506700ＧE1G29325QX363' },
        { name: 'a Greek payload lookalike', value: '506700GΕ1G29325QX363' },
        { name: 'a full-width first check digit', value: '506700GE1G29325QX3６3' },
        { name: 'an Arabic-Indic last check digit', value: '506700GE1G29325QX36٣' },
        { name: 'a Unicode letter that uppercases to S', value: 'ſTUVWXYZ012345678929' },
        { name: 'a Unicode letter that uppercases to I', value: '5493001KJTıIGC8Y1R12' },
        { name: 'an LEI label', value: 'LEI:506700GE1G29325QX363' },
    ])('rejects $name without normalization', ({ value }) => {
        expect(isValidLei(value)).toBe(false);
    });

    it.each([
        { name: 'an ASCII space', character: ' ' },
        { name: 'a tab', character: '\t' },
        { name: 'a newline', character: '\n' },
        { name: 'a carriage return', character: '\r' },
        { name: 'a nonbreaking space', character: '\u00a0' },
        { name: 'a Unicode line separator', character: '\u2028' },
        { name: 'a Unicode paragraph separator', character: '\u2029' },
        { name: 'a zero-width space', character: '\u200b' },
        { name: 'a null character', character: '\u0000' },
        { name: 'a hyphen', character: '-' },
        { name: 'a Unicode dash', character: '\u2013' },
        { name: 'a decimal point', character: '.' },
        { name: 'a plus sign', character: '+' },
        { name: 'a slash', character: '/' },
    ])('rejects $name without relying on length', ({ character }) => {
        const lei = '00000000000000000001';
        for (const index of [0, 4, 17, 18, 19]) {
            const candidate = lei.slice(0, index) + character + lei.slice(index + 1);
            expect(candidate).toHaveLength(20);
            expect(isValidLei(candidate), candidate).toBe(false);
        }
    });

    it.each([
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        {
            name: 'a format-matching object without a toUpperCase method',
            value: { length: 20, toString: (): string => '506700GE1G29325QX363' },
        },
    ])('throws TypeError for $name supplied at runtime', ({ value }) => {
        expect(() => Reflect.apply(isValidLei, undefined, [value])).toThrow(TypeError);
    });

    it.each([
        { name: 'a number', value: 12345 },
        { name: 'a bigint', value: 50670012345678901234n },
        { name: 'a boolean', value: true },
        { name: 'NaN', value: NaN },
        { name: 'Infinity', value: Infinity },
        { name: 'a symbol', value: Symbol('lei') },
        { name: 'a plain object', value: {} },
        { name: 'an empty array', value: [] },
        { name: 'an object with length 20 that fails the regex', value: { length: 20 } },
        { name: 'an array with 20 entries', value: Array<string>(20).fill('0') },
    ])('returns false when $name fails a preliminary runtime check', ({ value }) => {
        expect(Reflect.apply(isValidLei, undefined, [value])).toBe(false);
    });

    it('accepts a string and returns a plain boolean', () => {
        expectTypeOf(isValidLei).toEqualTypeOf<(lei: string) => boolean>();
    });

    it('exposes the same validator through the package entry point', () => {
        expect(publicIsValidLei).toBe(isValidLei);
        expectTypeOf(publicIsValidLei).toEqualTypeOf<(lei: string) => boolean>();
        expect(publicIsValidLei('506700GE1G29325QX363')).toBe(true);
        expect(publicIsValidLei('506700GE1G29325QX364')).toBe(false);
    });
});
