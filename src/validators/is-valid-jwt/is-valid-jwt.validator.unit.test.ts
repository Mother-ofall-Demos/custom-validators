import { Buffer } from 'node:buffer';
import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import { isValidJwt as publicIsValidJwt } from '../../../index.ts';
import { isValidJwt } from './is-valid-jwt.validator.ts';

const SIGNED_HEADER = 'eyJhbGciOiJIUzI1NiJ9';
const UNSECURED_HEADER = 'eyJhbGciOiJub25lIn0';
const EMPTY_CLAIMS = 'e30';
const COMPACT_TOKEN = `${SIGNED_HEADER}.${EMPTY_CLAIMS}.AA`;

function encodeJsonText(text: string): string {
    return Buffer.from(text).toString('base64url');
}

describe('isValidJwt', () => {
    it('exports the validator with a string input and boolean result', () => {
        expect(publicIsValidJwt).toBe(isValidJwt);
        expectTypeOf(publicIsValidJwt).toEqualTypeOf<(value: string) => boolean>();
        expect(publicIsValidJwt(COMPACT_TOKEN)).toBe(true);
    });

    it.each([
        { name: 'arbitrary signature bytes', value: `${SIGNED_HEADER}.${EMPTY_CLAIMS}.-_8` },
        { name: 'an empty signature with alg none', value: `${UNSECURED_HEADER}.${EMPTY_CLAIMS}.` },
        {
            name: 'a custom algorithm label and explicit base64url payload encoding',
            value: `${encodeJsonText('{"alg":"example-custom","b64":true}')}.${EMPTY_CLAIMS}.AA`,
        },
        {
            name: 'Unicode claims, an expired timestamp, and an application-specific audience',
            value: `${SIGNED_HEADER}.${encodeJsonText(' {"sub":"Μαρία","exp":0,"aud":"example"} ')}.AAAA`,
        },
    ])('accepts $name', ({ value }) => {
        expect(isValidJwt(value)).toBe(true);
    });

    it.each([
        { name: 'an empty string', value: '' },
        { name: 'a missing header', value: `.${EMPTY_CLAIMS}.AA` },
        { name: 'a detached payload', value: `${SIGNED_HEADER}..AA` },
        { name: 'two segments', value: `${SIGNED_HEADER}.${EMPTY_CLAIMS}` },
        { name: 'four segments', value: `${COMPACT_TOKEN}.` },
        { name: 'a five-part JWE', value: 'eyJhbGciOiJkaXIiLCJlbmMiOiJBMTI4R0NNIn0..AA.AA.AA' },
        { name: 'an authorization scheme prefix', value: `Bearer ${COMPACT_TOKEN}` },
        { name: 'internal whitespace', value: `${SIGNED_HEADER}.e 30.AA` },
        { name: 'padding in the payload', value: `${SIGNED_HEADER}.${EMPTY_CLAIMS}=.AA` },
        { name: 'nonzero unused payload bits', value: `${SIGNED_HEADER}.e31.AA` },
        { name: 'a malformed header', value: `${encodeJsonText('{')}.${EMPTY_CLAIMS}.AA` },
        { name: 'a non-object header', value: `${encodeJsonText('[]')}.${EMPTY_CLAIMS}.AA` },
        { name: 'a missing alg', value: `${EMPTY_CLAIMS}.${EMPTY_CLAIMS}.AA` },
        { name: 'a non-string alg', value: `${encodeJsonText('{"alg":null}')}.${EMPTY_CLAIMS}.AA` },
        { name: 'an empty alg', value: `${encodeJsonText('{"alg":""}')}.${EMPTY_CLAIMS}.AA` },
        {
            name: 'a non-ASCII alg',
            value: `${encodeJsonText('{"alg":"é"}')}.${EMPTY_CLAIMS}.AA`,
        },
        {
            name: 'an unencoded payload declaration',
            value: `${encodeJsonText('{"alg":"HS256","b64":false}')}.${EMPTY_CLAIMS}.AA`,
        },
        {
            name: 'a non-boolean b64 declaration',
            value: `${encodeJsonText('{"alg":"HS256","b64":"true"}')}.${EMPTY_CLAIMS}.AA`,
        },
        { name: 'an empty signature for a signing algorithm', value: `${SIGNED_HEADER}.e30.` },
        { name: 'a nonempty signature with alg none', value: `${UNSECURED_HEADER}.e30.AA` },
        { name: 'a signature with an impossible length', value: `${SIGNED_HEADER}.e30.A` },
        { name: 'a signature with nonzero unused bits', value: `${SIGNED_HEADER}.e30.AB` },
        { name: 'a signature with standard base64 characters', value: `${SIGNED_HEADER}.e30.+/8` },
        { name: 'a malformed payload', value: `${SIGNED_HEADER}.${encodeJsonText('{')}.AA` },
        { name: 'a non-object payload', value: `${SIGNED_HEADER}.${encodeJsonText('null')}.AA` },
        {
            name: 'an encoded nested token',
            value: `${SIGNED_HEADER}.${encodeJsonText(COMPACT_TOKEN)}.AA`,
        },
    ])('rejects $name', ({ value }) => {
        expect(isValidJwt(value)).toBe(false);
    });

    it('rejects non-string runtime values without coercion', () => {
        const toString = vi.fn(() => COMPACT_TOKEN);
        const values: unknown[] = [null, undefined, 0, [COMPACT_TOKEN], { toString }];

        for (const value of values) {
            expect(isValidJwt(value as string)).toBe(false);
        }
        expect(toString).not.toHaveBeenCalled();
    });
});

describe('isValidJwt input normalization', () => {
    it.each([' ', '\t', '\n', '\u00a0', '\u2003', '\ufeff', ' \t\n\u00a0\ufeff'])(
        'trims surrounding whitespace %j from value',
        (whitespace) => {
            const value = 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjMifQ.AA';
            for (const candidate of [
                whitespace + value,
                value + whitespace,
                whitespace + value + whitespace,
            ]) {
                expect(isValidJwt(candidate)).toBe(true);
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
        ['eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjMifQ.AA'],
        new String('eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjMifQ.AA'),
        {
            [Symbol.toPrimitive]() {
                throw new Error('Must not coerce input');
            },
            get trim() {
                throw new Error('Must not access input methods');
            },
        },
    ])('rejects non-string value (case %#) without coercion', (value) => {
        expect(Reflect.apply(isValidJwt, undefined, [value])).toBe(false);
    });
});
