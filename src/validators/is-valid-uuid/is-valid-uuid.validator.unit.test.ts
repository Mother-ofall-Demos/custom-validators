import { describe, expect, expectTypeOf, it } from 'vitest';
import { isValidUuid as publicIsValidUuid } from '../../../index.ts';
import { isValidUuid } from './is-valid-uuid.validator.ts';

type RuntimeUuidCase = { name: string; value: unknown };

// Synthetic format fixtures; these do not assert a particular generation algorithm.
const VALID_UUID = '12345678-1234-4234-8234-123456789abc';

describe('isValidUuid', () => {
    it.each([
        '12345678-1234-1234-8234-123456789abc',
        '12345678-1234-2234-9234-123456789abc',
        '12345678-1234-3234-a234-123456789abc',
        VALID_UUID,
        '12345678-1234-5234-b234-123456789abc',
        'ABCDEF01-ABCD-4BCD-ABCD-ABCDEF012345',
        'AbCdEf01-aBcD-4bCd-bCdE-aBcDeF012345',
        '00000000-0000-1000-8000-000000000000',
        'ffffffff-ffff-5fff-bfff-ffffffffffff',
    ])('accepts the supported UUID format %s', (uuid) => {
        expect(isValidUuid(uuid)).toBe(true);
    });

    it.each([1, 2, 3, 4, 5])(
        'accepts version %i with every supported variant field in either case',
        (version) => {
            for (const variant of ['8', '9', 'a', 'b', 'A', 'B']) {
                const uuid = `00000000-0000-${version}000-${variant}000-000000000000`;
                expect(isValidUuid(uuid), uuid).toBe(true);
            }
        }
    );

    it.each(['0', '6', '7', '8', '9', 'a', 'b', 'c', 'd', 'e', 'f', 'A', 'F'])(
        'rejects unsupported version field %s',
        (version) => {
            const uuid = VALID_UUID.slice(0, 14) + version + VALID_UUID.slice(15);
            expect(uuid).toHaveLength(36);
            expect(isValidUuid(uuid)).toBe(false);
        }
    );

    it.each(['0', '1', '2', '3', '4', '5', '6', '7', 'c', 'd', 'e', 'f', 'C', 'F'])(
        'rejects unsupported variant field %s',
        (variant) => {
            const uuid = VALID_UUID.slice(0, 19) + variant + VALID_UUID.slice(20);
            expect(uuid).toHaveLength(36);
            expect(isValidUuid(uuid)).toBe(false);
        }
    );

    it.each([
        { name: 'an empty string', value: '' },
        { name: 'the nil UUID', value: '00000000-0000-0000-0000-000000000000' },
        { name: 'all hexadecimal f characters', value: 'ffffffff-ffff-ffff-ffff-ffffffffffff' },
        { name: 'one missing character', value: VALID_UUID.slice(0, -1) },
        { name: 'one extra character', value: VALID_UUID + '0' },
        { name: 'two concatenated UUIDs', value: VALID_UUID.repeat(2) },
        { name: 'an excessive input length', value: VALID_UUID.repeat(1000) },
        { name: 'a compact hexadecimal identifier', value: VALID_UUID.replaceAll('-', '') },
        { name: 'braces', value: '{' + VALID_UUID + '}' },
        { name: 'parentheses', value: '(' + VALID_UUID + ')' },
        { name: 'a URN prefix', value: 'urn:uuid:' + VALID_UUID },
        { name: 'an uppercase URN prefix', value: 'URN:UUID:' + VALID_UUID },
        { name: 'a UUID label', value: 'UUID:' + VALID_UUID },
        { name: 'a JSON string wrapper', value: JSON.stringify(VALID_UUID) },
    ])('rejects $name', ({ value }) => {
        expect(isValidUuid(value)).toBe(false);
    });

    it.each([
        '1234567-12345-4234-8234-123456789abc',
        '12345678-123-44234-8234-123456789abc',
        '12345678-1234-423-48234-123456789abc',
        '12345678-1234-4234-823-4123456789abc',
    ])('rejects incorrectly sized groups despite a total length of 36: %s', (uuid) => {
        expect(uuid).toHaveLength(36);
        expect(isValidUuid(uuid)).toBe(false);
    });

    it.each([
        { name: 'an underscore', separator: '_' },
        { name: 'a colon', separator: ':' },
        { name: 'a period', separator: '.' },
        { name: 'a Unicode hyphen', separator: '\u2010' },
        { name: 'an en dash', separator: '\u2013' },
        { name: 'an em dash', separator: '\u2014' },
        { name: 'a full-width hyphen', separator: '\uff0d' },
    ])('rejects $name in each required hyphen position', ({ separator }) => {
        for (const index of [8, 13, 18, 23]) {
            const uuid = VALID_UUID.slice(0, index) + separator + VALID_UUID.slice(index + 1);
            expect(uuid).toHaveLength(36);
            expect(isValidUuid(uuid), uuid).toBe(false);
        }
    });

    it.each([
        { name: 'an ASCII space', character: ' ' },
        { name: 'a tab', character: '\t' },
        { name: 'a newline', character: '\n' },
        { name: 'a carriage return', character: '\r' },
        { name: 'CRLF', character: '\r\n' },
        { name: 'a nonbreaking space', character: '\u00a0' },
        { name: 'a Unicode line separator', character: '\u2028' },
        { name: 'a Unicode paragraph separator', character: '\u2029' },
        { name: 'a zero-width space', character: '\u200b' },
        { name: 'a byte-order mark', character: '\ufeff' },
        { name: 'a null character', character: '\u0000' },
    ])('rejects $name before, after, or inside a UUID without trimming', ({ character }) => {
        for (const uuid of [
            character + VALID_UUID,
            VALID_UUID + character,
            VALID_UUID.slice(0, 24) + character + VALID_UUID.slice(25),
        ]) {
            expect(isValidUuid(uuid), JSON.stringify(uuid)).toBe(false);
        }
    });

    it.each([
        { name: 'a lowercase non-hexadecimal letter', character: 'g' },
        { name: 'an uppercase non-hexadecimal letter', character: 'G' },
        { name: 'a full-width digit', character: '１' },
        { name: 'an Arabic-Indic digit', character: '١' },
        { name: 'an extended Arabic-Indic digit', character: '۱' },
        { name: 'a full-width hexadecimal letter', character: 'ａ' },
        { name: 'a Greek lookalike', character: 'Α' },
        { name: 'a Cyrillic lookalike', character: 'а' },
        { name: 'a plus sign', character: '+' },
        { name: 'a slash', character: '/' },
        { name: 'an extra hyphen', character: '-' },
    ])('rejects $name in hexadecimal payload positions without normalization', ({ character }) => {
        for (const index of [0, 9, 15, 20, 24, 35]) {
            const uuid = VALID_UUID.slice(0, index) + character + VALID_UUID.slice(index + 1);
            expect(uuid).toHaveLength(36);
            expect(isValidUuid(uuid), uuid).toBe(false);
        }
    });

    it.each<RuntimeUuidCase>([
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'a number', value: 1234 },
        { name: 'a bigint', value: 1234n },
        { name: 'a boolean', value: true },
        { name: 'NaN', value: NaN },
        { name: 'Infinity', value: Infinity },
        { name: 'a plain object', value: {} },
        { name: 'an empty array', value: [] },
        { name: 'multiple array elements', value: [VALID_UUID, VALID_UUID] },
        { name: 'a nonmatching string-like object', value: { toString: (): string => 'invalid' } },
    ])('returns false when $name fails the format after runtime string conversion', ({ value }) => {
        expect(Reflect.apply(isValidUuid, undefined, [value])).toBe(false);
    });

    it.each<RuntimeUuidCase>([
        { name: 'a boxed string', value: new String(VALID_UUID) },
        { name: 'a single-element array', value: Object.freeze([VALID_UUID]) },
        { name: 'a string-like object', value: { toString: (): string => VALID_UUID } },
        {
            name: 'an object with primitive conversion',
            value: { [Symbol.toPrimitive]: (): string => VALID_UUID },
        },
        {
            name: 'an object falling back to valueOf',
            value: { toString: (): object => ({}), valueOf: (): string => VALID_UUID },
        },
    ])('accepts $name when runtime conversion yields a matching UUID', ({ value }) => {
        expect(Reflect.apply(isValidUuid, undefined, [value])).toBe(true);
    });

    it.each<RuntimeUuidCase>([
        { name: 'a Symbol', value: Symbol('uuid') },
        { name: 'an object without conversion methods', value: Object.create(null) },
        {
            name: 'an object converting to a Symbol',
            value: { toString: (): symbol => Symbol('uuid') },
        },
        {
            name: 'an object converting to a nonprimitive',
            value: { [Symbol.toPrimitive]: () => ({}) },
        },
    ])('throws TypeError when $name cannot be converted to a string', ({ value }) => {
        expect(() => Reflect.apply(isValidUuid, undefined, [value])).toThrow(TypeError);
    });

    it('propagates the original error from user-defined string conversion', () => {
        const conversionError = new Error('Cannot convert UUID');
        const value = {
            toString: (): never => {
                throw conversionError;
            },
        };
        let receivedError: unknown;
        try {
            Reflect.apply(isValidUuid, undefined, [value]);
        } catch (error) {
            receivedError = error;
        }
        expect(receivedError).toBe(conversionError);
    });

    it('returns consistent results across repeated calls and preserves the input', () => {
        const uuid = VALID_UUID.toUpperCase();
        for (let call = 0; call < 3; call++) {
            expect(isValidUuid(uuid)).toBe(true);
        }
        expect(isValidUuid('invalid')).toBe(false);
        expect(isValidUuid(uuid)).toBe(true);
        expect(uuid).toBe('12345678-1234-4234-8234-123456789ABC');
    });

    it('exports a plain boolean validator from the package entry point', () => {
        expect(publicIsValidUuid).toBe(isValidUuid);
        expect(publicIsValidUuid(VALID_UUID)).toBe(true);
        expect(publicIsValidUuid('invalid')).toBe(false);
        expectTypeOf(isValidUuid).toEqualTypeOf<(uuid: string) => boolean>();
    });
});
