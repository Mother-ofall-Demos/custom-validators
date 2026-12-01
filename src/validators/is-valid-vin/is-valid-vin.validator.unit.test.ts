import { describe, expect, expectTypeOf, it } from 'vitest';
import { isValidVin } from './is-valid-vin.validator.ts';

// The first fixture is the worked example in 49 CFR 565.15(c):
// https://www.ecfr.gov/current/title-49/subtitle-B/chapter-V/part-565/subpart-B/section-565.15
// Other fixtures exercise checksum boundaries and do not assert vehicle existence.
const VALID_VINS = [
    '1G4AH59H45G118341',
    '1M8GDM9AXKP042788',
    '00000000000000000',
    '11111111111111111',
    '01234567890123456',
    'XXXXXXXX7XXXXXXXX',
    'ZZZZZZZZ9ZZZZZZZZ',
    'ABCDEFGH5JKLMNPRS',
] as const;

describe('isValidVin', () => {
    it.each(VALID_VINS)('accepts the checksum fixture %s', (vin) => {
        expect(isValidVin(vin)).toBe(true);
    });

    it.each(VALID_VINS)('accepts only the correct ninth-position check character for %s', (vin) => {
        for (const checkCharacter of '0123456789X') {
            const candidate = vin.slice(0, 8) + checkCharacter + vin.slice(9);
            expect(isValidVin(candidate), candidate).toBe(checkCharacter === vin.charAt(8));
        }
    });

    it.each([
        { characters: '0', value: 0 },
        { characters: '1AJ', value: 1 },
        { characters: '2BKS', value: 2 },
        { characters: '3CLT', value: 3 },
        { characters: '4DMU', value: 4 },
        { characters: '5ENV', value: 5 },
        { characters: '6FW', value: 6 },
        { characters: '7GPX', value: 7 },
        { characters: '8HY', value: 8 },
        { characters: '9RZ', value: 9 },
    ])(
        'transliterates $characters to $value at every payload position',
        ({ characters, value }) => {
            // Grouped transliterations and the weight sequence's arithmetic
            // progression provide an oracle without importing production tables.
            for (const character of characters) {
                for (let index = 0; index < 17; index++) {
                    if (index === 8) {
                        continue;
                    }
                    const weight = index === 7 ? 10 : index < 7 ? 8 - index : 18 - index;
                    const remainder = (BigInt(value) * BigInt(weight)) % 11n;
                    const checkCharacter = '0123456789X'.charAt(Number(remainder));
                    const candidate = Array<string>(17).fill('0');
                    candidate[index] = character;
                    candidate[8] = checkCharacter;
                    const vin = candidate.join('');

                    expect(isValidVin(vin), vin).toBe(true);
                    candidate[8] = '0123456789X'.charAt(Number((remainder + 1n) % 11n));
                    const incorrectVin = candidate.join('');
                    expect(isValidVin(incorrectVin), incorrectVin).toBe(false);
                }
            }
        }
    );

    it.each(['00000000000000000', '01234567890123456'])(
        'rejects every single-digit substitution in numeric fixture %s',
        (vin) => {
            for (let index = 0; index < vin.length; index++) {
                for (const digit of '0123456789') {
                    if (digit === vin.charAt(index)) {
                        continue;
                    }
                    const candidate = vin.slice(0, index) + digit + vin.slice(index + 1);
                    expect(isValidVin(candidate), candidate).toBe(false);
                }
            }
        }
    );

    it.each(['I', 'O', 'Q'])('rejects the forbidden letter %s in every position', (letter) => {
        const vin = '1G4AH59H45G118341';
        for (let index = 0; index < vin.length; index++) {
            const candidate = vin.slice(0, index) + letter + vin.slice(index + 1);
            expect(isValidVin(candidate), candidate).toBe(false);
        }
    });

    it('rejects every alphabetic check character other than uppercase X', () => {
        for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWYZ') {
            const candidate = '1M8GDM9A' + letter + 'KP042788';
            expect(isValidVin(candidate), candidate).toBe(false);
        }
    });

    it.each([0, 1, 15, 16, 18, 19, 1000])(
        'rejects %i characters even when the all-zero checksum would pass',
        (length) => {
            expect(isValidVin('0'.repeat(length))).toBe(false);
        }
    );

    it('preserves leading zeros and leaves the supplied string unchanged', () => {
        const vin = '01234567890123456';
        expect(isValidVin(vin)).toBe(true);
        expect(isValidVin(vin.slice(1))).toBe(false);
        expect(vin).toBe('01234567890123456');
    });

    it.each([
        { name: 'an incorrect numeric check digit', value: '1G4AH59H55G118341' },
        { name: 'a numeric check digit instead of X', value: '1M8GDM9A0KP042788' },
        { name: 'an X check digit instead of a numeric digit', value: '1G4AH59HX5G118341' },
        { name: 'a lowercase check character', value: '1M8GDM9AxKP042788' },
        { name: 'an entirely lowercase VIN', value: '1m8gdm9axkp042788' },
        { name: 'one lowercase payload letter', value: '1m8GDM9AXKP042788' },
        { name: 'a leading ASCII space', value: ' 1M8GDM9AXKP042788' },
        { name: 'a trailing ASCII space', value: '1M8GDM9AXKP042788 ' },
        { name: 'surrounding spaces', value: ' 1M8GDM9AXKP042788 ' },
        { name: 'an inserted space', value: '1M8GDM9AX KP042788' },
        { name: 'an inserted hyphen', value: '1M8GDM9AX-KP042788' },
        { name: 'a leading tab', value: '\t1M8GDM9AXKP042788' },
        { name: 'a trailing tab', value: '1M8GDM9AXKP042788\t' },
        { name: 'a trailing newline', value: '1M8GDM9AXKP042788\n' },
        { name: 'a trailing carriage return', value: '1M8GDM9AXKP042788\r' },
        { name: 'a trailing CRLF', value: '1M8GDM9AXKP042788\r\n' },
        { name: 'a leading nonbreaking space', value: '\u00a01M8GDM9AXKP042788' },
        { name: 'a leading byte-order mark', value: '\ufeff1M8GDM9AXKP042788' },
        { name: 'a VIN label', value: 'VIN:1M8GDM9AXKP042788' },
        { name: 'a full-width digit', value: '１M8GDM9AXKP042788' },
        { name: 'an Arabic-Indic digit', value: '١M8GDM9AXKP042788' },
        { name: 'an extended Arabic-Indic digit', value: '۱M8GDM9AXKP042788' },
        { name: 'a full-width payload letter', value: '1Ｍ8GDM9AXKP042788' },
        { name: 'a full-width check character', value: '1M8GDM9AＸKP042788' },
        { name: 'a Cyrillic check-character lookalike', value: '1M8GDM9AХKP042788' },
        { name: 'a Unicode letter that uppercases to S', value: 'ABCDEFGH5JKLMNPRſ' },
    ])('rejects $name without normalization', ({ value }) => {
        expect(isValidVin(value)).toBe(false);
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
    ])(
        'rejects $name in a payload or check position without relying on length',
        ({ character }) => {
            const vin = '00000000000000000';
            for (const index of [0, 8, 16]) {
                const candidate = vin.slice(0, index) + character + vin.slice(index + 1);
                expect(candidate).toHaveLength(17);
                expect(isValidVin(candidate), candidate).toBe(false);
            }
        }
    );

    it.each([
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        {
            name: 'an array with 17 characters but no split method',
            value: Array<string>(17).fill('0'),
        },
        { name: 'a noniterable object with length 17', value: { length: 17 } },
    ])('throws TypeError for $name supplied at runtime', ({ value }) => {
        expect(() => Reflect.apply(isValidVin, undefined, [value])).toThrow(TypeError);
    });

    it.each([
        { name: 'a number', value: 12345 },
        { name: 'a bigint', value: 12345678901234567n },
        { name: 'a boolean', value: true },
        { name: 'NaN', value: NaN },
        { name: 'Infinity', value: Infinity },
        { name: 'a symbol', value: Symbol('vin') },
        { name: 'a plain object', value: {} },
        { name: 'an empty array', value: [] },
    ])('returns false when $name fails the runtime length check', ({ value }) => {
        expect(Reflect.apply(isValidVin, undefined, [value])).toBe(false);
    });

    it('accepts a string and returns a plain boolean', () => {
        expectTypeOf(isValidVin).toEqualTypeOf<(vin: string) => boolean>();
    });
});
