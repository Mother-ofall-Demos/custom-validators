import { describe, expect, expectTypeOf, it } from 'vitest';
import { isValidGreekAfm as publicIsValidGreekAfm } from '../../../index.ts';
import { isValidGreekAfm } from './is-valid-greek-afm.validator.ts';

describe('isValidGreekAfm', () => {
    // Published checksum example also recorded in the VAT reference fixtures.
    it.each([
        { name: 'an unprefixed AFM with a leading zero', value: '094259216' },
        { name: 'the EL prefix', value: 'EL094259216' },
        { name: 'the GR prefix', value: 'GR094259216' },
        { name: 'a lowercase EL prefix', value: 'el094259216' },
        { name: 'a lowercase GR prefix', value: 'gr094259216' },
        { name: 'a mixed-case El prefix', value: 'El094259216' },
        { name: 'a mixed-case eL prefix', value: 'eL094259216' },
        { name: 'a mixed-case Gr prefix', value: 'Gr094259216' },
        { name: 'a mixed-case gR prefix', value: 'gR094259216' },
    ])('accepts $name', ({ value }) => {
        expect(isValidGreekAfm(value)).toBe(true);
    });

    it.each([
        { name: 'an empty string', value: '' },
        { name: 'only a prefix', value: 'EL' },
        { name: 'only the GR prefix', value: 'GR' },
        { name: 'eight digits', value: '09425921' },
        { name: 'ten digits', value: '0094259216' },
        { name: 'eight digits after EL', value: 'EL09425921' },
        { name: 'ten digits after GR', value: 'GR0094259216' },
        { name: 'an incorrect check digit', value: '094259217' },
        { name: 'an incorrect check digit after EL', value: 'EL094259217' },
        { name: 'an incorrect check digit after GR', value: 'GR094259217' },
        { name: 'a changed payload digit', value: '194259216' },
        { name: 'all zeros without a prefix', value: '000000000' },
        { name: 'all zeros after EL', value: 'EL000000000' },
        { name: 'all zeros after GR', value: 'GR000000000' },
        { name: 'an unknown prefix before a valid checksum', value: 'XX094259216' },
        { name: 'another country prefix before a valid checksum', value: 'DE094259216' },
        { name: 'two arbitrary characters before a valid checksum', value: '12094259216' },
        { name: 'a repeated prefix', value: 'ELEL094259216' },
        { name: 'two different Greek prefixes', value: 'ELGR094259216' },
        { name: 'a prefix at the end', value: '094259216EL' },
        { name: 'a letter in the payload', value: '0A4259216' },
        { name: 'a letter in the check digit', value: '09425921A' },
        { name: 'a space between prefix and payload', value: 'EL 094259216' },
        { name: 'an ASCII space instead of a zero', value: ' 94259216' },
        { name: 'a prefixed ASCII space instead of a zero', value: 'EL 94259216' },
        { name: 'a tab instead of a zero', value: '\t94259216' },
        { name: 'a newline instead of a zero', value: '\n94259216' },
        { name: 'a carriage return instead of a zero', value: '\r94259216' },
        { name: 'a nonbreaking space instead of a zero', value: '\u00a094259216' },
        { name: 'hyphen-separated digits', value: '094-259-216' },
        { name: 'a decimal point', value: '094259.16' },
        { name: 'a plus sign', value: '+94259216' },
        { name: 'a null character', value: '\u000094259216' },
        { name: 'full-width digits', value: '０９４２５９２１６' },
        { name: 'Arabic-Indic digits', value: '٠٩٤٢٥٩٢١٦' },
        { name: 'a Greek lookalike in the prefix', value: 'ΕL094259216' },
        { name: 'full-width prefix letters', value: 'ＥＬ094259216' },
    ])('rejects $name', ({ value }) => {
        expect(isValidGreekAfm(value)).toBe(false);
    });

    it.each([
        '00000000',
        '00000001',
        '00000002',
        '00000003',
        '00000004',
        '00000005',
        '00000006',
        '00000007',
        '00000008',
        '00000009',
        '00000018',
        '00000019',
        '12345678',
        '99999999',
    ])('matches exact arithmetic for every check digit of synthetic payload %s', (payload) => {
        // An independent doubling recurrence avoids the implementation's weight table.
        // These fixtures assert mathematical consistency, not issuance or registration.
        const accumulated = [...payload].reduce((sum, digit) => sum * 2n + BigInt(digit), 0n);
        const expectedCheckDigit = Number(((accumulated * 2n) % 11n) % 10n);
        for (let digit = 0; digit <= 9; digit++) {
            const afm = payload + String(digit);
            const expected = afm !== '000000000' && digit === expectedCheckDigit;
            expect(isValidGreekAfm(afm), afm).toBe(expected);
            expect(isValidGreekAfm('EL' + afm), 'EL' + afm).toBe(expected);
            expect(isValidGreekAfm('GR' + afm), 'GR' + afm).toBe(expected);
        }
    });

    it('accepts a string and returns a plain boolean', () => {
        expectTypeOf(isValidGreekAfm).toEqualTypeOf<(afm: string) => boolean>();
    });

    it('exposes the same validator through the package entry point', () => {
        expect(publicIsValidGreekAfm).toBe(isValidGreekAfm);
    });
});

describe('isValidGreekAfm input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from afm',
        (whitespace) => {
            const value = '094259216';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidGreekAfm(candidate)).toBe(true);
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
        ['094259216'],
        new String('094259216'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string afm (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidGreekAfm, undefined, [value])).toBe(false);
    });
});
