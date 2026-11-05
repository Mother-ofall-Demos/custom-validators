import { describe, expect, it } from 'vitest';
import { iso7064Mod11_10 } from './iso-7064-mod-11-10.utility.ts';

describe('iso7064Mod11_10', () => {
    it.each(['794623', '002006673085', '136695976', '33392005961'])(
        'checks published vector %s',
        (input) => {
            expect(iso7064Mod11_10(input)).toBe(1);
            expect(
                iso7064Mod11_10(input.slice(0, -1) + String((Number(input.slice(-1)) + 1) % 10))
            ).not.toBe(1);
        }
    );
    it.each(['', 'A', ' 794623', '794623\n', '７９４６２３'])('rejects %j', (input) => {
        expect(iso7064Mod11_10(input)).toBeNaN();
    });
});
