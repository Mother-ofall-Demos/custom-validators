import { describe, expect, expectTypeOf, it } from 'vitest';
import { isValidCusip as publicIsValidCusip } from '../../../index.ts';
import { isValidCusip } from './is-valid-cusip.validator.ts';

// Published identifiers, with check digits independently verified:
// https://engee.com/helpcenter/stable/en/interactive-scripts/data_analysis/cusip.html
// https://www.sifma.org/wp-content/uploads/2017/10/Reg-SCI-Playbook-2017.pdf.pdf
const VALID_CUSIPS = [
    '037833100',
    '594918104',
    '17275R102',
    '38259P508',
    '68389X105',
    'Y47601102',
    '88167AAE1',
    '3130A8T52',
    '377080AZ9',
    '14313XAC4',
] as const;

describe('isValidCusip', () => {
    it.each(VALID_CUSIPS)('accepts the published checksum example %s', (cusip) => {
        expect(isValidCusip(cusip)).toBe(true);
    });

    it.each(VALID_CUSIPS)('rejects every incorrect final check digit for %s', (cusip) => {
        for (let digit = 0; digit <= 9; digit++) {
            const candidate = cusip.slice(0, -1) + String(digit);
            expect(isValidCusip(candidate), candidate).toBe(String(digit) === cusip.slice(-1));
        }
    });

    // Arithmetic boundary fixtures, not claims about issuance or registration.
    it.each([
        '000000000',
        '000000018',
        '111111118',
        '999999998',
        'AAAAAAAA8',
        'ZZZZZZZZ0',
        'A0Z9A0Z94',
        '0A0Z0A0Z2',
    ])(
        'checks every final digit against independent exact arithmetic for synthetic %s',
        (cusip) => {
            const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
            // Explicit doubled-value digit sums avoid the production converter's
            // character codes and its division/remainder-based digit reduction.
            const doubledDigitSums = [
                0n,
                2n,
                4n,
                6n,
                8n,
                1n,
                3n,
                5n,
                7n,
                9n,
                2n,
                4n,
                6n,
                8n,
                10n,
                3n,
                5n,
                7n,
                9n,
                11n,
                4n,
                6n,
                8n,
                10n,
                12n,
                5n,
                7n,
                9n,
                11n,
                13n,
                6n,
                8n,
                10n,
                12n,
                14n,
                7n,
            ];
            const sum = [...cusip.slice(0, 8)].reduce((total, character, index) => {
                const value = alphabet.indexOf(character);
                if (index % 2 === 1) {
                    const reduced = doubledDigitSums[value];
                    expect(reduced).toBeDefined();
                    return total + (reduced ?? 0n);
                }
                return (
                    total + [...String(value)].reduce((digits, digit) => digits + BigInt(digit), 0n)
                );
            }, 0n);
            const expectedCheckDigit = String((10n - (sum % 10n)) % 10n);
            expect(expectedCheckDigit).toBe(cusip.slice(-1));
            for (let digit = 0; digit <= 9; digit++) {
                const candidate = cusip.slice(0, -1) + String(digit);
                expect(isValidCusip(candidate), candidate).toBe(
                    String(digit) === expectedCheckDigit
                );
            }
        }
    );

    it.each([
        { name: 'an empty string', value: '' },
        { name: 'one digit', value: '0' },
        { name: 'eight characters without a check digit', value: '03783310' },
        { name: 'ten characters', value: '0037833100' },
        { name: 'a complete ISIN', value: 'US0378331005' },
        { name: 'an incorrect check digit', value: '037833101' },
        { name: 'an incorrect alphanumeric checksum', value: '68389X106' },
        { name: 'a changed undoubled payload digit', value: '137833100' },
        { name: 'a changed doubled payload digit', value: '047833100' },
        { name: 'an alphabetic check character', value: '03783310A' },
        { name: 'a lowercase payload letter', value: '17275r102' },
        { name: 'an entirely lowercase payload', value: 'aaaaaaaa8' },
        { name: 'a hyphen separator', value: '037833-100' },
        { name: 'an embedded hyphen', value: '03783-100' },
        { name: 'an embedded decimal point', value: '03783.100' },
        { name: 'an embedded plus sign', value: '+37833100' },
        { name: 'an unsupported asterisk in the payload', value: '03783*100' },
        { name: 'an unsupported at sign in the payload', value: '03783@100' },
        { name: 'an unsupported hash sign in the payload', value: '03783#100' },
        { name: 'an embedded ASCII space', value: '03 833100' },
        { name: 'a space instead of a leading zero', value: ' 37833100' },
        { name: 'a tab instead of a leading zero', value: '\t37833100' },
        { name: 'a newline instead of a leading zero', value: '\n37833100' },
        { name: 'a space instead of a zero check digit', value: '03783310 ' },
        { name: 'a tab instead of a zero check digit', value: '03783310\t' },
        { name: 'a newline instead of a zero check digit', value: '03783310\n' },
        { name: 'a carriage return instead of a zero check digit', value: '03783310\r' },
        { name: 'a nonbreaking space instead of a zero check digit', value: '03783310\u00a0' },
        { name: 'a byte-order mark instead of a zero check digit', value: '03783310\ufeff' },
        { name: 'a null character', value: '03783310\u0000' },
        { name: 'a Unicode dash', value: '03783\u2013100' },
        { name: 'a full-width digit', value: '０37833100' },
        { name: 'an Arabic-Indic digit', value: '٠37833100' },
        { name: 'a full-width check digit', value: '03783310０' },
        { name: 'a full-width payload letter', value: '17275Ｒ102' },
        { name: 'a Greek payload lookalike', value: '68389Χ105' },
        { name: 'a non-ASCII letter that uppercases to ASCII', value: '68389ſ105' },
    ])('rejects $name without normalization', ({ value }) => {
        expect(isValidCusip(value)).toBe(false);
    });

    it.each([
        { name: 'a number', value: 37833100 },
        { name: 'a bigint', value: 37833100n },
        { name: 'a boolean', value: false },
        { name: 'a plain object', value: {} },
        { name: 'an empty array', value: [] },
    ])('returns false when $name fails the runtime length check', ({ value }) => {
        expect(Reflect.apply(isValidCusip, undefined, [value])).toBe(false);
    });

    it('accepts a string and returns a plain boolean', () => {
        expectTypeOf(isValidCusip).toEqualTypeOf<(cusip: string) => boolean>();
    });

    it('exposes the same validator through the package entry point', () => {
        expect(publicIsValidCusip).toBe(isValidCusip);
        expectTypeOf(publicIsValidCusip).toEqualTypeOf<(cusip: string) => boolean>();
        expect(publicIsValidCusip('037833100')).toBe(true);
        expect(publicIsValidCusip('037833101')).toBe(false);
    });
});

describe('isValidCusip input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from cusip',
        (whitespace) => {
            const value = '037833100';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidCusip(candidate)).toBe(true);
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
        ['037833100'],
        new String('037833100'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string cusip (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidCusip, undefined, [value])).toBe(false);
    });
});
