import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import { semverIdentifiersChecks } from './semver-identifiers-checks.utility.ts';

type RuntimeIdentifierCase = { name: string; value: unknown };

describe('semverIdentifiersChecks', () => {
    it.each([
        '0',
        '1',
        '10',
        'alpha',
        'ALPHA',
        'alpha.1',
        '01a',
        '0A',
        '00-',
        '-',
        '--',
        'x-y-z.--',
    ])('accepts %s for both prerelease and build identifiers', (identifiers) => {
        expect(semverIdentifiersChecks(identifiers, false)).toBe(true);
        expect(semverIdentifiersChecks(identifiers, true)).toBe(true);
    });

    it.each(['00', '01', '000123', 'alpha.01', '01.alpha', 'alpha.000.beta'])(
        'allows numeric leading zeros in %s only for build metadata',
        (identifiers) => {
            expect(semverIdentifiersChecks(identifiers, false)).toBe(false);
            expect(semverIdentifiersChecks(identifiers, true)).toBe(true);
        }
    );

    it.each([
        '',
        '.',
        '..',
        '.alpha',
        'alpha.',
        'alpha..beta',
        'a_b',
        'a+b',
        'a/b',
        'a b',
        'a\n',
        'α',
        '１',
    ])('rejects empty or unsupported identifiers in %j for both modes', (identifiers) => {
        expect(semverIdentifiersChecks(identifiers, false)).toBe(false);
        expect(semverIdentifiersChecks(identifiers, true)).toBe(false);
    });

    it('accepts every ASCII letter, digit and hyphen as a single identifier', () => {
        for (const character of 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-') {
            expect(semverIdentifiersChecks(character, false), character).toBe(true);
            expect(semverIdentifiersChecks(character, true), character).toBe(true);
        }
    });

    it('checks leading zeros without numeric conversion or an identifier-length cap', () => {
        const largeNumber = '9'.repeat(10000);
        expect(semverIdentifiersChecks(largeNumber, false)).toBe(true);
        expect(semverIdentifiersChecks('0' + largeNumber, false)).toBe(false);
        expect(semverIdentifiersChecks('0' + largeNumber, true)).toBe(true);
        expect(semverIdentifiersChecks('0' + largeNumber + 'a', false)).toBe(true);
    });

    it('accepts many identifiers without recursive parsing', () => {
        const identifiers = Array<string>(10000).fill('alpha').join('.');
        expect(semverIdentifiersChecks(identifiers, false)).toBe(true);
        expect(semverIdentifiersChecks(identifiers + '.', false)).toBe(false);
    });

    it.each<RuntimeIdentifierCase>([
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'a number', value: 1 },
        { name: 'a bigint', value: 1n },
        { name: 'a boolean', value: true },
        { name: 'a Symbol', value: Symbol('identifier') },
        { name: 'a plain object', value: {} },
        { name: 'an array', value: ['alpha'] },
        { name: 'a boxed string', value: new String('alpha') },
    ])('returns false for the non-string identifier list $name', ({ value }) => {
        expect(Reflect.apply(semverIdentifiersChecks, undefined, [value, false])).toBe(false);
    });

    it.each<RuntimeIdentifierCase>([
        { name: 'undefined', value: undefined },
        { name: 'null', value: null },
        { name: 'zero', value: 0 },
        { name: 'one', value: 1 },
        { name: 'a string', value: 'true' },
        { name: 'an object', value: {} },
    ])('returns false for the non-boolean leading-zero flag $name', ({ value }) => {
        expect(Reflect.apply(semverIdentifiersChecks, undefined, ['alpha', value])).toBe(false);
    });

    it('does not invoke custom conversion methods', () => {
        const toString = vi.fn(() => {
            throw new Error('Unexpected conversion');
        });
        expect(Reflect.apply(semverIdentifiersChecks, undefined, [{ toString }, false])).toBe(
            false
        );
        expect(toString).not.toHaveBeenCalled();
    });

    it('preserves identifier spelling and returns a boolean', () => {
        const identifiers = 'ALpha.01a.--';
        expect(semverIdentifiersChecks(identifiers, false)).toBe(true);
        expect(identifiers).toBe('ALpha.01a.--');
        expectTypeOf(semverIdentifiersChecks).toEqualTypeOf<
            (identifiers: string, allowNumericLeadingZeros: boolean) => boolean
        >();
    });
});
