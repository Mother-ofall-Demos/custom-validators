import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import { isValidSemver as publicIsValidSemver } from '../../../index.ts';
import { isValidSemver } from './is-valid-semver.validator.ts';

type RuntimeVersionCase = { name: string; value: unknown };

describe('isValidSemver', () => {
    // SemVer 2.0.0 examples and synthetic cases for the same grammar.
    it.each([
        '0.0.0',
        '0.1.0',
        '1.0.0',
        '1.2.3',
        '10.20.30',
        '1.0.0-alpha',
        '1.0.0-alpha.1',
        '1.0.0-alpha.beta',
        '1.0.0-beta',
        '1.0.0-beta.2',
        '1.0.0-beta.11',
        '1.0.0-rc.1',
        '1.0.0-0.3.7',
        '1.0.0-x.7.z.92',
        '1.0.0-x-y-z.--',
        '1.2.3-0',
        '1.2.3--',
        '1.2.3--.0',
        '1.2.3-01a',
        '1.2.3-01-',
        '1.2.3-0A',
        '1.2.3-01a.00b',
        '1.2.3+0',
        '1.2.3+001',
        '1.2.3+001.002.003',
        '1.2.3+-',
        '1.2.3+--',
        '1.0.0+20130313144700',
        '1.0.0+21AF26D3----117B344092BD',
        '1.0.0-alpha+001',
        '1.0.0-beta+exp.sha.5114f85',
        '1.2.3-rc.1+Build.42',
        '1.2.3+build-alpha.1',
        '1.2.3--+build',
        '1.2.3-0+0',
        '1.2.3-A+Z',
    ])('accepts valid SemVer %s', (version) => {
        expect(isValidSemver(version)).toBe(true);
    });

    it.each([
        '',
        '1',
        '1.2',
        '1.2.3.4',
        '1..3',
        '.1.2',
        '1.2.',
        '01.2.3',
        '1.02.3',
        '1.2.03',
        '00.0.0',
        '-1.2.3',
        '1.-2.3',
        '1.2.-3',
        '-0.1.0',
        '+1.2.3',
        '1.2.+3',
        '1e1.2.3',
        '0x1.2.3',
        '0b1.2.3',
        'NaN.2.3',
        'Infinity.2.3',
        'v1.2.3',
        'V1.2.3',
        '=1.2.3',
        '^1.2.3',
        '~1.2.3',
        '>=1.2.3',
        '1.x',
        '1.2.*',
        '*',
        '1.2.3 || 2.0.0',
        '1.2.3 - 2.0.0',
        '1.2-alpha',
        '1.2+build',
        '1.2.3-',
        '1.2.3+',
        '1.2.3-+build',
        '1.2.3-alpha+',
        '1.2.3-.alpha',
        '1.2.3-alpha.',
        '1.2.3-alpha..beta',
        '1.2.3+.build',
        '1.2.3+build.',
        '1.2.3+..',
        '1.2.3++build',
        '1.2.3-alpha++build',
        '1.2.3+build+extra',
        '1.2.3-alpha+build+extra',
    ])('rejects malformed versions, ranges or wrappers in %j', (version) => {
        expect(isValidSemver(version)).toBe(false);
    });

    it.each(['00', '01', '001', '000123'])(
        'rejects numeric identifier %s in any core or prerelease position while allowing it in builds',
        (identifier) => {
            for (let index = 0; index < 3; index++) {
                const numbers = ['1', '2', '3'];
                numbers[index] = identifier;
                expect(isValidSemver(numbers.join('.'))).toBe(false);
                const identifiers = ['alpha', 'beta', 'rc'];
                identifiers[index] = identifier;
                expect(isValidSemver('1.2.3-' + identifiers.join('.'))).toBe(false);
                expect(isValidSemver('1.2.3+' + identifiers.join('.'))).toBe(true);
            }
        }
    );

    it.each([
        { name: 'a zero-width space', character: '\u200b' },
        { name: 'a null character', character: '\u0000' },
        { name: 'an underscore', character: '_' },
        { name: 'a slash', character: '/' },
        { name: 'a backslash', character: '\\' },
        { name: 'an at sign', character: '@' },
        { name: 'a colon', character: ':' },
        { name: 'a comma', character: ',' },
        { name: 'an asterisk', character: '*' },
        { name: 'a Unicode hyphen', character: '\u2010' },
        { name: 'an en dash', character: '\u2013' },
        { name: 'a full-width dot', character: '\uff0e' },
        { name: 'a full-width digit', character: '１' },
        { name: 'an Arabic-Indic digit', character: '١' },
        { name: 'a Greek lookalike', character: 'Α' },
        { name: 'a Cyrillic lookalike', character: 'а' },
        { name: 'a full-width letter', character: 'Ａ' },
        { name: 'a lone surrogate', character: '\ud800' },
        { name: 'an emoji', character: '💻' },
    ])('rejects $name throughout the version without normalization', ({ character }) => {
        for (const version of [
            character + '1.2.3',
            '1.2.3' + character,
            '1' + character + '.2.3',
            '1.2.3-al' + character + 'pha',
            '1.2.3-alpha+bu' + character + 'ild',
            '1.2.3-alpha+build' + character,
        ]) {
            expect(isValidSemver(version), JSON.stringify(version)).toBe(false);
        }
    });

    it.each(['9007199254740991', '9007199254740992', '9007199254740993', '9'.repeat(10000)])(
        'accepts arbitrarily large numeric components without rounding or an upper bound',
        (number) => {
            expect(isValidSemver(`${number}.${number}.${number}`)).toBe(true);
            expect(isValidSemver(`1.2.3-${number}+00${number}`)).toBe(true);
            expect(isValidSemver(`1.2.3-0${number}`)).toBe(false);
            expect(isValidSemver(`1.2.3-0${number}a`)).toBe(true);
        }
    );

    it('accepts long prerelease/build lists and rejects a trailing empty identifier', () => {
        const prerelease = Array<string>(10000).fill('rc.1').join('.');
        const build = Array<string>(10000).fill('001.sha').join('.');
        expect(isValidSemver(`1.2.3-${prerelease}+${build}`)).toBe(true);
        expect(isValidSemver(`1.2.3-${prerelease}.+${build}`)).toBe(false);
        expect(isValidSemver(`1.2.3-${prerelease}+${build}.`)).toBe(false);
    });

    it.each<RuntimeVersionCase>([
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'a number', value: 123 },
        { name: 'a bigint', value: 123n },
        { name: 'a boolean', value: true },
        { name: 'NaN', value: NaN },
        { name: 'Infinity', value: Infinity },
        { name: 'a Symbol', value: Symbol('version') },
        { name: 'a plain object', value: {} },
        { name: 'an array', value: ['1.2.3'] },
        { name: 'a boxed string', value: new String('1.2.3') },
    ])('returns false for the non-string runtime input $name', ({ value }) => {
        expect(Reflect.apply(isValidSemver, undefined, [value])).toBe(false);
    });

    it('does not invoke conversion methods or access non-string input properties', () => {
        const conversion = vi.fn(() => {
            throw new Error('Unexpected conversion');
        });
        const version = {
            [Symbol.toPrimitive]: conversion,
            get indexOf() {
                return conversion();
            },
        };
        expect(Reflect.apply(isValidSemver, undefined, [version])).toBe(false);
        expect(conversion).not.toHaveBeenCalled();
    });

    it('preserves case and spelling across repeated calls', () => {
        const version = '1.2.3-ALpha.01a+Build.001';
        for (let call = 0; call < 3; call++) {
            expect(isValidSemver(version)).toBe(true);
            expect(isValidSemver('1.2.3-01')).toBe(false);
        }
        expect(version).toBe('1.2.3-ALpha.01a+Build.001');
    });

    it('exports a plain boolean validator from the package entry point', () => {
        expect(publicIsValidSemver).toBe(isValidSemver);
        expect(publicIsValidSemver('1.2.3-rc.1+build.42')).toBe(true);
        expect(publicIsValidSemver('v1.2.3')).toBe(false);
        expectTypeOf(publicIsValidSemver).toEqualTypeOf<(version: string) => boolean>();
    });
});

describe('isValidSemver input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from version',
        (whitespace) => {
            const value = '1.2.3';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidSemver(candidate)).toBe(true);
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
        ['1.2.3'],
        new String('1.2.3'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string version (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidSemver, undefined, [value])).toBe(false);
    });
});
