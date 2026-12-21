import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import { isDisposableEmail as publicIsDisposableEmail } from '../../../index.ts';
import { isDisposableEmail } from './is-disposable-email.validator.ts';

describe('isDisposableEmail', () => {
    it('exports the validator with a string input and boolean result', () => {
        expect(publicIsDisposableEmail).toBe(isDisposableEmail);
        expectTypeOf(publicIsDisposableEmail).toEqualTypeOf<(email: string) => boolean>();
        expect(publicIsDisposableEmail('user@mailinator.com')).toBe(true);
    });

    it.each([
        'user@mailinator.com',
        'user+tag@GUERRILLAMAIL.COM',
        'first.last@maildrop.cc',
        'user@10minutemail.com',
        'user@yopmail.com',
        'user@inboxkitten.com',
        'user@sub.MAILINATOR.COM',
        'user@one.two.10minutemail.co.uk',
        'user@xn--5nx.cc',
    ])('recognizes the listed domain or parent of %s', (email) => {
        expect(isDisposableEmail(email)).toBe(true);
    });

    it.each([
        'user@example.com',
        'user@gmail.com',
        'user@outlook.com',
        'user@proton.me',
        'user@co.uk',
        'user@example.co.uk',
        'user@not-a-listed-mailinator.com',
        'user@mailinator.com.example.com',
        'mailinator.com@example.com',
        'user@localhost',
    ])('returns false for an unlisted domain in %s', (email) => {
        expect(isDisposableEmail(email)).toBe(false);
    });

    it.each([
        { name: 'empty input', email: '' },
        { name: 'a bare domain', email: 'mailinator.com' },
        { name: 'an empty local part', email: '@mailinator.com' },
        { name: 'an empty domain', email: 'user@' },
        { name: 'multiple at signs', email: 'user@other.example@mailinator.com' },
        { name: 'a local part with consecutive dots', email: 'user..name@mailinator.com' },
        { name: 'a quoted local part', email: '"user"@mailinator.com' },
        { name: 'a non-ASCII local part', email: 'usér@mailinator.com' },
        { name: 'a display name and brackets', email: 'User <user@mailinator.com>' },
        { name: 'a host with a port', email: 'user@mailinator.com:443' },
        { name: 'a host with a trailing root dot', email: 'user@mailinator.com.' },
        { name: 'a non-ASCII domain lookalike', email: 'user@inboxKitten.com' },
        { name: 'a Unicode dot', email: 'user@mailinator．com' },
        { name: 'an empty domain label', email: 'user@sub..mailinator.com' },
        { name: 'a label with a leading hyphen', email: 'user@-sub.mailinator.com' },
        { name: 'a label with an underscore', email: 'user@sub_test.mailinator.com' },
    ])('returns false for $name', ({ email }) => {
        expect(isDisposableEmail(email)).toBe(false);
    });

    it('checks local-part, DNS label and hostname length boundaries', () => {
        const longPrefix = ['a'.repeat(63), 'b'.repeat(63), 'c'.repeat(63)].join('.');

        expect(isDisposableEmail(`${'a'.repeat(64)}@mailinator.com`)).toBe(true);
        expect(isDisposableEmail(`${'a'.repeat(65)}@mailinator.com`)).toBe(false);
        expect(isDisposableEmail(`u@${'a'.repeat(64)}.mailinator.com`)).toBe(false);
        expect(isDisposableEmail(`u@${longPrefix}.${'d'.repeat(46)}.mailinator.com`)).toBe(true);
        expect(isDisposableEmail(`u@${longPrefix}.${'d'.repeat(47)}.mailinator.com`)).toBe(false);
    });

    it('returns false for non-strings without coercion', () => {
        const toString = vi.fn(() => 'user@mailinator.com');
        const values: unknown[] = [null, undefined, 0, ['user@mailinator.com'], { toString }];

        for (const value of values) {
            expect(isDisposableEmail(value as string)).toBe(false);
        }
        expect(toString).not.toHaveBeenCalled();
    });
});

describe('isDisposableEmail input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from email',
        (whitespace) => {
            const value = 'user@mailinator.com';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isDisposableEmail(candidate)).toBe(true);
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
        ['user@mailinator.com'],
        new String('user@mailinator.com'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string email (case %#) without coercion', (value) => {
        expect(Reflect.apply(isDisposableEmail, undefined, [value])).toBe(false);
    });
});
