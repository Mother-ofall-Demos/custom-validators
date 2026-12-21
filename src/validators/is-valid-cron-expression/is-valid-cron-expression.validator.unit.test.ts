import { describe, expect, expectTypeOf, it } from 'vitest';
import { isValidCronExpression as publicIsValidCronExpression } from '../../../index.ts';
import { isValidCronExpression } from './is-valid-cron-expression.validator.ts';

describe('isValidCronExpression', () => {
    it.each([
        '* * * * *',
        '0 0 1 1 0',
        '59 23 31 12 7',
        '05 09 01 07 00',
        '0 9 * * 1-5',
        '0 9 * FeB-MaY Mon,wed,FRI',
        '0 9 * 1,Mar,6-SEP Sun,1-Fri',
        '0 9 * JAN,FEB,MAR,APR,MAY,JUN,JUL,AUG,SEP,OCT,NOV,DEC SUN,MON,TUE,WED,THU,FRI,SAT',
        '0,15,30,45 8-18/2 * * *',
        '*/15,10 00-23/02 01,15 */3 MON-FRI/2',
        '0 9 * DEC-DEC SAT-7',
        '30 4 1,15 * 5',
        '0 0 31 FEB *',
        ' \t*/15\t  9 * * MoN-Fri\t ',
    ])('accepts %j', (expression) => {
        expect(isValidCronExpression(expression)).toBe(true);
    });

    it.each([
        { name: 'empty string', expression: '' },
        { name: 'only spaces and tabs', expression: ' \t ' },
        { name: 'four fields', expression: '* * * *' },
        { name: 'six fields with seconds', expression: '0 * * * * *' },
        { name: 'seven fields with a year', expression: '0 0 9 * * * 2030' },
        { name: 'command after the schedule', expression: '* * * * * echo hello' },
        { name: 'comment after the schedule', expression: '* * * * * # daily' },
        { name: 'macro', expression: '@daily' },
        { name: 'time zone assignment', expression: 'CRON_TZ=UTC * * * * *' },
        { name: 'minute above 59', expression: '60 * * * *' },
        { name: 'hour above 23', expression: '* 24 * * *' },
        { name: 'day of month below 1', expression: '* * 0 * *' },
        { name: 'day of month above 31', expression: '* * 32 * *' },
        { name: 'month below 1', expression: '* * * 0 *' },
        { name: 'month above 12', expression: '* * * 13 *' },
        { name: 'weekday above 7', expression: '* * * * 8' },
        { name: 'reversed named weekday range', expression: '* * * * FRI-MON' },
        { name: 'reversed numeric weekday range', expression: '* * * * 5-0' },
        { name: 'weekday name in the month field', expression: '* * * MON *' },
        { name: 'month name in the weekday field', expression: '* * * * JAN' },
        { name: 'month name in the day-of-month field', expression: '* * JAN * *' },
        { name: 'full month name', expression: '* * * January *' },
        { name: 'whitespace inside a list', expression: '0, 15 * * * *' },
        { name: 'empty list item', expression: '0,,15 * * * *' },
        { name: 'leading comma', expression: ',15 * * * *' },
        { name: 'trailing comma', expression: '* * * * 1,' },
        { name: 'newline between fields', expression: '* * *\n* *' },
        { name: 'nonbreaking space between fields', expression: '0\u00a09 * * *' },
        { name: 'non-ASCII digits', expression: '١٥ * * * *' },
        { name: 'non-ASCII letters', expression: '* * * * ſun' },
        { name: 'randomization operator', expression: '0~10 * * * *' },
        { name: 'Quartz day wildcard', expression: '0 0 ? * MON' },
        { name: 'Quartz last day operator', expression: '0 0 L * *' },
        { name: 'Quartz nearest weekday operator', expression: '0 0 15W * *' },
        { name: 'Quartz nth weekday operator', expression: '0 0 * * MON#2' },
    ])('rejects $name', ({ expression }) => {
        expect(isValidCronExpression(expression)).toBe(false);
    });

    it.each([
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'a number', value: 123 },
        { name: 'a Symbol', value: Symbol('cron') },
        { name: 'an array', value: ['* * * * *'] },
        { name: 'a boxed string', value: new String('* * * * *') },
        { name: 'an object with a string representation', value: { toString: () => '* * * * *' } },
    ])('rejects $name without coercion', ({ value }) => {
        expect(Reflect.apply(isValidCronExpression, undefined, [value])).toBe(false);
    });

    it('exports the string-to-boolean validator from the package entry point', () => {
        expect(publicIsValidCronExpression).toBe(isValidCronExpression);
        expectTypeOf(publicIsValidCronExpression).toEqualTypeOf<(expression: string) => boolean>();
    });
});

describe('isValidCronExpression input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from expression',
        (whitespace) => {
            const value = '0-59/15 * * * *';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidCronExpression(candidate)).toBe(true);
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
        ['0-59/15 * * * *'],
        new String('0-59/15 * * * *'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string expression (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidCronExpression, undefined, [value])).toBe(false);
    });
});
