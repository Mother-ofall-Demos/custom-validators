import { describe, expect, expectTypeOf, it } from 'vitest';
import { isValidEmail as publicIsValidEmail } from '../../../index.ts';
import { isValidEmail } from './is-valid-email.validator.ts';

type RuntimeEmailCase = { name: string; value: unknown };
type ThrowingEmailCase = { name: string; createInput: (error: Error) => unknown };

const EMAIL = 'user@example.com';

describe('isValidEmail', () => {
    it.each([
        EMAIL,
        'first.last_01@example-domain.co',
        'USER@EXAMPLE.COM',
        'User.Name@Sub.Example.CoM',
        'a@b.co',
        '0@1.AB',
        'user@sub.example.com',
        'user@example.zzzz',
        'user@xn--bcher-kva.de',
    ])('accepts the implemented ASCII pattern in %s', (email) => {
        expect(isValidEmail(email)).toBe(true);
    });

    it('accepts every supported ASCII character in the local part', () => {
        for (const character of 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789._-') {
            const email = character + '@example.com';
            expect(isValidEmail(email), email).toBe(true);
        }
    });

    it('accepts every supported ASCII character in the domain portion', () => {
        for (const character of 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.-') {
            const email = 'user@' + character + 'a.com';
            expect(isValidEmail(email), email).toBe(true);
        }
    });

    it('accepts ASCII letters in either case throughout the final suffix', () => {
        for (const character of 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ') {
            expect(isValidEmail('user@example.' + character + 'a')).toBe(true);
            expect(isValidEmail('user@example.a' + character)).toBe(true);
        }
    });

    it.each([0, 1, 2, 3, 49, 50, 51, 100])(
        'requires 2–50 final suffix letters for a suffix of length %i',
        (length) => {
            for (const letter of ['a', 'Z']) {
                expect(isValidEmail('user@example.' + letter.repeat(length))).toBe(
                    length >= 2 && length <= 50
                );
            }
        }
    );

    it.each([
        '.user@example.com',
        'user.@example.com',
        'user..name@-example..com',
        '.@-.ab',
        'user@.example.com',
        'user@..com',
        'user@example-.com',
        'user@example..com',
    ])('accepts unchecked dot and hyphen positions in %s', (email) => {
        expect(isValidEmail(email)).toBe(true);
    });

    it.each([
        { name: 'a local part longer than 64 characters', email: 'a'.repeat(65) + '@example.com' },
        {
            name: 'a domain label longer than 63 characters',
            email: 'user@' + 'a'.repeat(64) + '.com',
        },
        { name: 'a domain longer than 253 characters', email: 'user@' + 'a.'.repeat(130) + 'com' },
        {
            name: 'long local and domain portions',
            email: 'a'.repeat(1000) + '@' + 'b'.repeat(1000) + '.com',
        },
    ])('imposes no additional length limit on $name', ({ email }) => {
        expect(isValidEmail(email)).toBe(true);
    });

    it.each([
        '',
        ' ',
        '\n',
        'user',
        '@example.com',
        'user@',
        'user@example',
        'user@example.c',
        'user@example.123',
        'user@example.c0m',
        'user@example.com.',
        'user@example.com_',
        'user@example.com-',
        'user@example.com1',
        'user@example.com!',
        'user@example.com/',
        'user@exam_ple.com',
        'user@bücher.de',
        '用户@example.com',
        'user@127.0.0.1',
        'user@[127.0.0.1]',
        'user@[IPv6:2001:db8::1]',
        '"user"@example.com',
        '<user@example.com>',
        'user+@example.com',
        'user@example.com,invalid',
    ])('rejects %j when no matching suffix or line exists', (email) => {
        expect(isValidEmail(email)).toBe(false);
    });

    it.each([
        'prefix: user@example.com',
        ' user@example.com',
        'Name <user@example.com',
        '"user@example.com',
        'name+tag@example.com',
        'user name@example.com',
        'user!name@example.com',
        'üser@example.com',
        '用户user@example.com',
        '😀user@example.com',
        'ignored@user@example.com',
        'first@example.com,user@second.net',
    ])('accepts a matching substring in %j without a start anchor', (email) => {
        expect(isValidEmail(email)).toBe(true);
    });

    it.each([
        { name: 'LF', separator: '\n' },
        { name: 'CR', separator: '\r' },
        { name: 'CRLF', separator: '\r\n' },
        { name: 'a Unicode line separator', separator: '\u2028' },
        { name: 'a Unicode paragraph separator', separator: '\u2029' },
    ])('accepts any matching line delimited by $name', ({ separator }) => {
        for (const email of [
            EMAIL + separator,
            separator + EMAIL,
            EMAIL + separator + 'invalid',
            'invalid' + separator + EMAIL,
            'invalid' + separator + EMAIL + separator + 'invalid',
        ]) {
            expect(isValidEmail(email), JSON.stringify(email)).toBe(true);
        }

        expect(isValidEmail('user@exa' + separator + 'mple.com')).toBe(false);
        expect(isValidEmail(EMAIL + ' ' + separator + 'invalid')).toBe(false);
    });

    it.each([
        { name: 'a space', character: ' ' },
        { name: 'a tab', character: '\t' },
        { name: 'a vertical tab', character: '\v' },
        { name: 'a form feed', character: '\f' },
        { name: 'a nonbreaking space', character: '\u00a0' },
        { name: 'a zero-width space', character: '\u200b' },
        { name: 'a byte-order mark', character: '\ufeff' },
        { name: 'a null character', character: '\0' },
    ])('skips leading $name but does not trim it from a line ending', ({ character }) => {
        expect(isValidEmail(character + EMAIL)).toBe(true);
        expect(isValidEmail(EMAIL + character)).toBe(false);
        expect(isValidEmail('user@example' + character + '.com')).toBe(false);
    });

    it.each([
        { name: 'a digit', character: '0' },
        { name: 'an underscore', character: '_' },
        { name: 'a hyphen', character: '-' },
        { name: 'a plus sign', character: '+' },
        { name: 'a fullwidth letter', character: 'ａ' },
        { name: 'a fullwidth digit', character: '０' },
        { name: 'an Arabic-Indic digit', character: '٠' },
        { name: 'an accented letter', character: 'é' },
        { name: 'a combining accent', character: '\u0301' },
        { name: 'a Greek lookalike', character: 'Α' },
        { name: 'a Cyrillic lookalike', character: 'а' },
        { name: 'an emoji', character: '😀' },
        { name: 'a lone surrogate', character: '\ud800' },
    ])('rejects $name within the final suffix without Unicode normalization', ({ character }) => {
        expect(isValidEmail('user@example.' + character + 'a')).toBe(false);
        expect(isValidEmail('user@example.a' + character)).toBe(false);
    });

    it.each([
        'user＠example.com',
        'user@example．com',
        'user@ｅxample.com',
        'ｕｓｅｒ@example.com',
        'user@examрle.com',
    ])('rejects %j without Unicode lookalike conversion', (email) => {
        expect(isValidEmail(email)).toBe(false);
    });

    it.each<RuntimeEmailCase>([
        { name: 'null', value: null },
        { name: 'undefined', value: undefined },
        { name: 'zero', value: 0 },
        { name: 'a number', value: 12345 },
        { name: 'NaN', value: NaN },
        { name: 'infinity', value: Infinity },
        { name: 'a bigint', value: 12345n },
        { name: 'true', value: true },
        { name: 'false', value: false },
        { name: 'a plain object', value: {} },
        { name: 'an empty array', value: [] },
        { name: 'a nonmatching boxed string', value: new String('invalid') },
        { name: 'a nonmatching string-like object', value: { toString: () => 'invalid' } },
    ])('returns false when $name has no match after runtime string conversion', ({ value }) => {
        expect(Reflect.apply(isValidEmail, undefined, [value])).toBe(false);
    });

    it.each<RuntimeEmailCase>([
        { name: 'a boxed string', value: Object.freeze(new String(EMAIL)) },
        { name: 'a single-element array', value: Object.freeze([EMAIL]) },
        { name: 'a multi-element array', value: Object.freeze(['invalid', EMAIL]) },
        { name: 'a string-like object', value: { toString: () => EMAIL } },
        {
            name: 'an object with primitive conversion',
            value: { [Symbol.toPrimitive]: () => EMAIL },
        },
        {
            name: 'an object falling back to valueOf',
            value: { toString: () => ({}), valueOf: () => EMAIL },
        },
    ])('accepts $name when runtime conversion yields a matching substring', ({ value }) => {
        expect(Reflect.apply(isValidEmail, undefined, [value])).toBe(true);
    });

    it.each<RuntimeEmailCase>([
        { name: 'a Symbol', value: Symbol('email') },
        { name: 'a boxed Symbol', value: Object(Symbol('email')) },
        { name: 'an object without conversion methods', value: Object.create(null) },
        { name: 'an object converting to a Symbol', value: { toString: () => Symbol('email') } },
        {
            name: 'an object converting to a nonprimitive',
            value: { [Symbol.toPrimitive]: () => ({}) },
        },
    ])('throws TypeError when $name cannot be converted to a string', ({ value }) => {
        expect(() => Reflect.apply(isValidEmail, undefined, [value])).toThrow(TypeError);
    });

    it.each<ThrowingEmailCase>([
        {
            name: 'primitive-conversion property access',
            createInput: (error) => ({
                get [Symbol.toPrimitive]() {
                    throw error;
                },
            }),
        },
        {
            name: 'primitive conversion',
            createInput: (error) => ({
                [Symbol.toPrimitive]: () => {
                    throw error;
                },
            }),
        },
        {
            name: 'toString property access',
            createInput: (error) => ({
                get toString() {
                    throw error;
                },
            }),
        },
        {
            name: 'a toString call',
            createInput: (error) => ({
                toString: () => {
                    throw error;
                },
            }),
        },
        {
            name: 'a valueOf fallback',
            createInput: (error) => ({
                toString: () => ({}),
                valueOf: () => {
                    throw error;
                },
            }),
        },
    ])('propagates the original error from $name', ({ createInput }) => {
        const conversionError = new Error('Cannot convert email');
        let receivedError: unknown;
        try {
            Reflect.apply(isValidEmail, undefined, [createInput(conversionError)]);
        } catch (error) {
            receivedError = error;
        }
        expect(receivedError).toBe(conversionError);
    });

    it('does not share global regular-expression state across repeated calls', () => {
        for (let call = 0; call < 3; call++) {
            expect(isValidEmail(EMAIL)).toBe(true);
            expect(isValidEmail(EMAIL)).toBe(true);
            expect(isValidEmail('invalid')).toBe(false);
            expect(isValidEmail(EMAIL + '\ninvalid')).toBe(true);
        }
    });

    it('exports a plain boolean validator from the package entry point', () => {
        expect(publicIsValidEmail).toBe(isValidEmail);
        expect(publicIsValidEmail(EMAIL)).toBe(true);
        expect(publicIsValidEmail('invalid')).toBe(false);
        expectTypeOf(publicIsValidEmail).toEqualTypeOf<(email: string) => boolean>();
        expectTypeOf(isValidEmail(EMAIL)).toEqualTypeOf<boolean>();
    });
});
