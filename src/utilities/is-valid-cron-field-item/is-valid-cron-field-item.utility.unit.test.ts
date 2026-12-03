import { describe, expect, it } from 'vitest';
import { isValidCronFieldItem } from './is-valid-cron-field-item.utility.ts';

describe('isValidCronFieldItem', () => {
    it.each(['*', '0', '59', '0-59', '0-0', '00-59/015', '*/1', '*/60', '*/9007199254740991'])(
        'accepts %j as a minute item',
        (item) => {
            expect(isValidCronFieldItem(item, 0, 59)).toBe(true);
        }
    );

    it.each([
        '',
        '60',
        '50-10',
        '59-60/90',
        '-1',
        '+1',
        '1.0',
        '1e1',
        '0x10',
        '0-',
        '-10',
        '0--10',
        '0-10-20',
        '*-10',
        '1-*',
        '10/5',
        '*/',
        '*/0',
        '*/-1',
        '*/+1',
        '*/1.5',
        '*/1e1',
        '*//5',
        '*/5/2',
        '*/５',
        '*/9007199254740992',
        '1,2',
        ' 1',
        '5\n',
        '*/5\n',
        '9'.repeat(400),
    ])('rejects %j as a minute item', (item) => {
        expect(isValidCronFieldItem(item, 0, 59)).toBe(false);
    });

    it('uses the lower field bound as the value of the first supplied name', () => {
        const names = ['jan', 'feb', 'mar'];
        expect(isValidCronFieldItem('jAn-1', 1, 3, names)).toBe(true);
        expect(isValidCronFieldItem('3-MAR', 1, 3, names)).toBe(true);
        expect(isValidCronFieldItem('2-JAN', 1, 3, names)).toBe(false);
        expect(isValidCronFieldItem('MAR-2', 1, 3, names)).toBe(false);
        expect(isValidCronFieldItem('JAN-FOO', 1, 3, names)).toBe(false);
        expect(isValidCronFieldItem('january', 1, 3, names)).toBe(false);
    });

    it('throws when bypassing the string contract with a null item', () => {
        expect(() => Reflect.apply(isValidCronFieldItem, undefined, [null, 0, 59])).toThrow(
            TypeError
        );
    });
});
