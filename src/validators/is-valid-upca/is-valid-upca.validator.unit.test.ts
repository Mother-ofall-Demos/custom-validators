import { describe, expect, expectTypeOf, it } from 'vitest';
import { isValidUpcA as publicIsValidUpcA } from '../../../index.ts';
import { isValidUpcA } from './is-valid-upca.validator.ts';

type RuntimeUpcACase = { name: string; value: unknown };
type ThrowingUpcACase = { name: string; createInput: (error: Error) => unknown };

const UPC_A = '036000291452';

// Checksum fixtures only; these do not assert GS1 allocation or product existence.
const VALID_UPCS = [
    UPC_A,
    '042100005264',
    '012345678905',
    '000000000000',
    '000000000017',
    '000000000109',
    '100000000007',
    '111111111117',
    '999999999993',
    '123456789012',
    '170000000000',
] as const;

// Independent oracle: sum all digits once and add two extra copies of positions 1, 3, …, 11.
function exactChecksumRemainder(upca: string): bigint {
    const digits = [...upca].map((digit) => BigInt(digit));
    const digitSum = digits.reduce((sum, digit) => sum + digit, 0n);
    const oddPositionSum = digits
        .filter((_, index) => index % 2 === 0)
        .reduce((sum, digit) => sum + digit, 0n);
    return (digitSum + 2n * oddPositionSum) % 10n;
}

// Non-string runtime fixtures must supply indexed digits as well as a matching string value.
function createIndexedInput(): Record<string, unknown> {
    return { ...UPC_A.split(''), length: UPC_A.length, toString: () => UPC_A };
}

describe('isValidUpcA', () => {
    it.each(VALID_UPCS)('accepts checksum fixture %s', (upca) => {
        expect(exactChecksumRemainder(upca)).toBe(0n);
        expect(isValidUpcA(upca)).toBe(true);
    });

    it.each(VALID_UPCS)('accepts only the correct final check digit for %s', (upca) => {
        for (const checkDigit of '0123456789') {
            const candidate = upca.slice(0, -1) + checkDigit;
            expect(isValidUpcA(candidate), candidate).toBe(checkDigit === upca.slice(-1));
        }
    });

    it.each([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10])(
        'matches exact arithmetic for every digit at payload position %i',
        (position) => {
            for (const digit of '0123456789') {
                const payload = [...'12345678901'];
                payload[position] = digit;
                for (const checkDigit of '0123456789') {
                    const candidate = payload.join('') + checkDigit;
                    expect(isValidUpcA(candidate), candidate).toBe(
                        exactChecksumRemainder(candidate) === 0n
                    );
                }
            }
        }
    );

    it.each(['123456789014', '000000000019', '000000000107', '100000000009'])(
        'rejects %s calculated with reversed positional weights',
        (upca) => {
            expect(exactChecksumRemainder(upca)).not.toBe(0n);
            expect(isValidUpcA(upca)).toBe(false);
        }
    );

    it('sums weighted products without reducing their decimal digits', () => {
        // The payload products total 58, including 18 and 15; digit reduction gives 40.
        expect(isValidUpcA(UPC_A)).toBe(true);
        expect(isValidUpcA('036000291450')).toBe(false);
    });

    it('checks mathematical consistency without checking GS1 allocation', () => {
        expect(isValidUpcA('000000000000')).toBe(true);
        expect(isValidUpcA('123456789012')).toBe(true);
    });

    it.each([0, 1, 6, 8, 10, 11, 12, 13, 14, 1000])(
        'requires exactly twelve digits for an all-zero input of length %i',
        (length) => {
            expect(isValidUpcA('0'.repeat(length))).toBe(length === 12);
        }
    );

    it.each([
        '03600029145',
        '0360002914520',
        '96385074',
        '4006381333931',
        '036000-291452',
        '036000 291452',
        '036000–291452',
        ' 036000291452',
        '036000291452 ',
        '036000291452\n',
        '036000291452\r\n',
        '\t036000291452',
        'UPC:036000291452',
        '０３６０００２９１４５２',
        '٠٣٦٠٠٠٢٩١٤٥٢',
    ])('rejects unsupported formatting in %j without normalization', (upca) => {
        expect(isValidUpcA(upca)).toBe(false);
    });

    it.each([
        { name: 'a lowercase letter', character: 'a' },
        { name: 'an uppercase letter', character: 'A' },
        { name: 'an X check character', character: 'X' },
        { name: 'a space', character: ' ' },
        { name: 'a hyphen', character: '-' },
        { name: 'a plus sign', character: '+' },
        { name: 'a decimal point', character: '.' },
        { name: 'a tab', character: '\t' },
        { name: 'a newline', character: '\n' },
        { name: 'a carriage return', character: '\r' },
        { name: 'a null character', character: '\0' },
        { name: 'a nonbreaking space', character: '\u00a0' },
        { name: 'a zero-width space', character: '\u200b' },
        { name: 'a Unicode line separator', character: '\u2028' },
        { name: 'a Unicode paragraph separator', character: '\u2029' },
        { name: 'a fullwidth digit', character: '０' },
        { name: 'an Arabic-Indic digit', character: '٠' },
        { name: 'a Unicode minus sign', character: '−' },
        { name: 'an emoji', character: '😀' },
        { name: 'a lone surrogate', character: '\ud800' },
    ])('rejects $name at every position', ({ character }) => {
        const upca = '000000000000';
        for (let position = 0; position < upca.length; position++) {
            const candidate = upca.slice(0, position) + character + upca.slice(position + 1);
            expect(isValidUpcA(candidate), JSON.stringify(candidate)).toBe(false);
        }
    });

    it.each<RuntimeUpcACase>([
        { name: 'a number', value: 123456789012 },
        { name: 'zero', value: 0 },
        { name: 'NaN', value: NaN },
        { name: 'infinity', value: Infinity },
        { name: 'a bigint', value: 123456789012n },
        { name: 'true', value: true },
        { name: 'false', value: false },
        { name: 'a Symbol', value: Symbol(UPC_A) },
        { name: 'a boxed Symbol', value: Object(Symbol(UPC_A)) },
        { name: 'a plain object', value: {} },
        { name: 'an empty array', value: [] },
        { name: 'a single-element array', value: [UPC_A] },
        { name: 'a digit array', value: [...UPC_A] },
        { name: 'a string-valued length', value: { length: '12', toString: () => UPC_A } },
        { name: 'missing indexed digits', value: { length: 12, toString: () => UPC_A } },
        {
            name: 'a missing indexed check digit',
            value: { ...createIndexedInput(), 11: undefined },
        },
        {
            name: 'a missing indexed payload digit',
            value: { ...createIndexedInput(), 0: undefined },
        },
        { name: 'a boxed string with an invalid checksum', value: new String('036000291453') },
    ])('returns false for $name under the existing runtime behavior', ({ value }) => {
        expect(Reflect.apply(isValidUpcA, undefined, [value])).toBe(false);
    });

    it.each<RuntimeUpcACase>([
        { name: 'a boxed string', value: new String(UPC_A) },
        { name: 'an indexed string-like object', value: createIndexedInput() },
        {
            name: 'an indexed object with primitive conversion',
            value: { ...createIndexedInput(), [Symbol.toPrimitive]: () => UPC_A },
        },
        {
            name: 'an indexed object falling back to valueOf',
            value: { ...createIndexedInput(), toString: () => ({}), valueOf: () => UPC_A },
        },
    ])('can accept $name through matching length, indexed values and conversion', ({ value }) => {
        expect(Reflect.apply(isValidUpcA, undefined, [value])).toBe(true);
    });

    it.each<RuntimeUpcACase>([
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        {
            name: 'an unconvertible input with length twelve',
            value: Object.assign(Object.create(null), { length: 12 }),
        },
        {
            name: 'an input converting to a Symbol',
            value: { length: 12, toString: () => Symbol('upca') },
        },
        {
            name: 'an input converting to a nonprimitive',
            value: { length: 12, [Symbol.toPrimitive]: () => ({}) },
        },
        {
            name: 'an indexed Symbol check digit',
            value: { ...createIndexedInput(), 11: Symbol('digit') },
        },
        {
            name: 'an indexed Symbol payload digit',
            value: { ...createIndexedInput(), 0: Symbol('digit') },
        },
    ])('throws TypeError for $name when required runtime conversion fails', ({ value }) => {
        expect(() => Reflect.apply(isValidUpcA, undefined, [value])).toThrow(TypeError);
    });

    it.each<ThrowingUpcACase>([
        {
            name: 'length property access',
            createInput: (error) => ({
                get length() {
                    throw error;
                },
            }),
        },
        {
            name: 'input string conversion',
            createInput: (error) => ({
                length: 12,
                toString: () => {
                    throw error;
                },
            }),
        },
        {
            name: 'indexed check-digit property access',
            createInput: (error) => ({
                ...createIndexedInput(),
                get 11() {
                    throw error;
                },
            }),
        },
        {
            name: 'indexed payload property access',
            createInput: (error) => ({
                ...createIndexedInput(),
                get 0() {
                    throw error;
                },
            }),
        },
        {
            name: 'indexed check-digit conversion',
            createInput: (error) => ({
                ...createIndexedInput(),
                11: {
                    toString: () => {
                        throw error;
                    },
                },
            }),
        },
        {
            name: 'indexed payload conversion',
            createInput: (error) => ({
                ...createIndexedInput(),
                0: {
                    toString: () => {
                        throw error;
                    },
                },
            }),
        },
    ])('propagates the original error from $name', ({ createInput }) => {
        const inputError = new Error('Cannot read UPC-A');
        let receivedError: unknown;
        try {
            Reflect.apply(isValidUpcA, undefined, [createInput(inputError)]);
        } catch (error) {
            receivedError = error;
        }
        expect(receivedError).toBe(inputError);
    });

    it('accepts a frozen boxed string without changing its leading zeros', () => {
        const upca = Object.freeze(new String(UPC_A));
        expect(Reflect.apply(isValidUpcA, undefined, [upca])).toBe(true);
        expect(upca.valueOf()).toBe(UPC_A);
    });

    it('returns consistent results across repeated calls', () => {
        for (let call = 0; call < 3; call++) {
            expect(isValidUpcA(UPC_A)).toBe(true);
            expect(isValidUpcA('036000291453')).toBe(false);
            expect(isValidUpcA('000000000000')).toBe(true);
        }
    });

    it('exports a plain boolean validator from the package entry point', () => {
        expect(publicIsValidUpcA).toBe(isValidUpcA);
        expect(publicIsValidUpcA(UPC_A)).toBe(true);
        expect(publicIsValidUpcA('036000291453')).toBe(false);
        expectTypeOf(publicIsValidUpcA).toEqualTypeOf<(upca: string) => boolean>();
        expectTypeOf(isValidUpcA(UPC_A)).toEqualTypeOf<boolean>();
    });
});
