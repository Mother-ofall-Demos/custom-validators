import { Buffer } from 'node:buffer';
import { describe, expect, it } from 'vitest';
import { isCanonicalBase64Url, parseBase64UrlJsonObject } from './base64url.utility.ts';

describe('isCanonicalBase64Url', () => {
    it('accepts Node encodings across all final quantum lengths', () => {
        const bytes = Buffer.from(Array.from({ length: 256 }, (_, index) => 255 - index));

        for (let length = 0; length <= bytes.length; length++) {
            const encoded = bytes.subarray(0, length).toString('base64url');

            expect(isCanonicalBase64Url(encoded), `${length} bytes`).toBe(true);
        }
    });

    it.each([
        { name: 'one final character', value: 'QUJDA' },
        { name: 'two final characters with nonzero unused bits', value: 'AB' },
        { name: 'three final characters with nonzero unused bits', value: '-_9' },
        { name: 'padding', value: '-_8=' },
        { name: 'the standard base64 alphabet', value: '+/8' },
        { name: 'a trailing line feed', value: 'QUJD\nA' },
        { name: 'a non-ASCII letter', value: 'ÉA' },
    ])('rejects $name', ({ value }) => {
        expect(isCanonicalBase64Url(value)).toBe(false);
    });
});

describe('parseBase64UrlJsonObject', () => {
    it('decodes an object with Unicode, JSON whitespace, and URL-safe characters', () => {
        const encoded = Buffer.from(' \r\n{"s":"ab😾cd😿é😀"}\t').toString('base64url');

        expect(encoded).toContain('-');
        expect(encoded).toContain('_');
        expect(parseBase64UrlJsonObject(encoded)).toEqual({ s: 'ab😾cd😿é😀' });
    });

    it('uses the last occurrence of a duplicate member', () => {
        const encoded = Buffer.from('{"sub":"first","sub":"last"}').toString('base64url');

        expect(parseBase64UrlJsonObject(encoded)).toEqual({ sub: 'last' });
    });

    it.each([
        { name: 'malformed JSON', json: '{"x":}' },
        { name: 'two JSON objects', json: '{}{}' },
        { name: 'a JSON array', json: '[]' },
        { name: 'a JSON string', json: '"text"' },
        { name: 'JSON null', json: 'null' },
        { name: 'the empty string', json: '' },
        { name: 'a leading byte order mark', json: '\ufeff{}' },
    ])('rejects $name', ({ json }) => {
        expect(parseBase64UrlJsonObject(Buffer.from(json).toString('base64url'))).toBeUndefined();
    });

    it('rejects malformed UTF-8 even when replacement would produce valid JSON', () => {
        const bytes = Buffer.concat([
            Buffer.from('{"x":"'),
            Buffer.from([0xff]),
            Buffer.from('"}'),
        ]);

        expect(JSON.parse(bytes.toString('utf8'))).toEqual({ x: '�' });
        expect(parseBase64UrlJsonObject(bytes.toString('base64url'))).toBeUndefined();
    });

    it('rejects noncanonical encodings of otherwise valid JSON', () => {
        expect(parseBase64UrlJsonObject('e31')).toBeUndefined();
        expect(parseBase64UrlJsonObject('e30=')).toBeUndefined();
    });
});
