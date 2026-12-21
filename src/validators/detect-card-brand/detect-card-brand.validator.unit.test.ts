import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import { detectCardBrand as publicDetectCardBrand, type CardBrand } from '../../../index.ts';
import { isValidCreditCardNumber } from '../is-valid-credit-card-number/is-valid-credit-card-number.validator.ts';
import { detectCardBrand } from './detect-card-brand.validator.ts';

describe('detectCardBrand', () => {
    it('exports the detector and its result type from the package entry point', () => {
        expect(publicDetectCardBrand).toBe(detectCardBrand);
        expect(publicDetectCardBrand('4')).toBe('visa');
        expectTypeOf(publicDetectCardBrand).toEqualTypeOf<
            (value: string) => CardBrand | undefined
        >();
        expectTypeOf<CardBrand>().toEqualTypeOf<
            | 'visa'
            | 'mastercard'
            | 'amex'
            | 'discover'
            | 'diners-club'
            | 'jcb'
            | 'unionpay'
            | 'maestro'
        >();
    });

    it.each<[CardBrand, string[]]>([
        ['visa', ['4', '40000000']],
        ['mastercard', ['51', '55', '222100', '2421', '27209999']],
        ['amex', ['34', '37']],
        ['discover', ['6011', '644', '651', '658']],
        ['diners-club', ['300', '305', '3095', '36', '38', '39']],
        ['jcb', ['1800', '2131', '3088', '3094', '3096', '3102', '3112', '3120']],
        ['jcb', ['3158', '3159', '3337', '3349', '3528', '3589']],
        ['unionpay', ['62', '622126', '62379699', '81']],
        ['maestro', ['63900000', '63909999', '67']],
    ])('identifies %s from %j', (brand, numbers) => {
        for (const number of numbers) {
            expect(detectCardBrand(number), number).toBe(brand);
        }
    });

    it.each([
        '3',
        '5',
        '222',
        '272',
        '64',
        '65',
        '639',
        '309',
        '35',
        '502',
        '6',
        '0',
        '04',
        '9411',
        '50',
        '56',
        '222099',
        '272100',
        '6010',
        '6012',
        '643',
        '659',
        '299',
        '306',
        '3087',
        '3103',
        '3111',
        '3121',
        '3157',
        '3160',
        '3336',
        '3350',
        '3527',
        '3590',
        '63899999',
        '63910000',
        '66',
        '68',
        '80',
        '82',
    ])('returns undefined for incomplete or unmatched prefix %s', (number) => {
        expect(detectCardBrand(number)).toBeUndefined();
    });

    it.each([
        ['  -2  2-2-1-- ', 'mastercard'],
        ['37-82 82', 'amex'],
        ['60-11', 'discover'],
        ['62 2126', 'unionpay'],
    ])('removes ASCII spaces and hyphens from %j', (number, brand) => {
        expect(detectCardBrand(number)).toBe(brand);
    });

    it('ignores Luhn, complete account-number lengths and safe-integer limits', () => {
        const testNumber = '4111111111111112';

        expect(isValidCreditCardNumber(testNumber)).toBe(false);
        expect(detectCardBrand(testNumber)).toBe('visa');
        expect(detectCardBrand('2221')).toBe('mastercard');
        expect(detectCardBrand(`55${'0'.repeat(30)}`)).toBe('mastercard');
    });

    it.each([
        { name: 'empty input', value: '' },
        { name: 'only separators', value: ' - -- ' },
        { name: 'letters after a known prefix', value: '4111a' },
        { name: 'masked digits', value: '4111 **** 1111' },
        { name: 'a tab', value: '4\t111' },
        { name: 'a nonbreaking space', value: '4\u00a0111' },
        { name: 'a Unicode dash', value: '4\u2013111' },
        { name: 'non-ASCII digits', value: '4١١١' },
        { name: 'a fullwidth Visa prefix', value: '４111' },
        { name: 'a plus sign', value: '+4111' },
        { name: 'a decimal point', value: '4.111' },
    ])('returns undefined for $name', ({ value }) => {
        expect(detectCardBrand(value)).toBeUndefined();
    });

    it('returns undefined for non-strings without coercion', () => {
        const toString = vi.fn(() => '4111');
        const values: unknown[] = [
            null,
            undefined,
            4111,
            4111n,
            ['4111'],
            new String('4111'),
            { toString },
        ];

        for (const value of values) {
            expect(detectCardBrand(value as string)).toBeUndefined();
        }
        expect(toString).not.toHaveBeenCalled();
    });
});

describe('detectCardBrand input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from cardNumber',
        (whitespace) => {
            const value = '4111111111111111';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(detectCardBrand(candidate)).toBe('visa');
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
        ['4111111111111111'],
        new String('4111111111111111'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string cardNumber (case %#) without coercion', (value) => {
        expect(Reflect.apply(detectCardBrand, undefined, [value])).toBeUndefined();
    });
});
