import { describe, expect, it } from 'vitest';
import { removeCharacterFromStringUtility } from './remove-character-from-strings.utility.ts';

describe('removeCharacterFromStringUtility', () => {
    it.each([
        { name: 'an empty pattern list', input: 'a-b c', patterns: [], expected: 'a-b c' },
        { name: 'an empty input', input: '', patterns: [' ', '-'], expected: '' },
        { name: 'empty input and patterns', input: '', patterns: [], expected: '' },
        { name: 'no matching characters', input: 'abc', patterns: ['x'], expected: 'abc' },
        { name: 'one matching character', input: 'a-b', patterns: ['-'], expected: 'ab' },
        { name: 'all occurrences', input: '-a--b-', patterns: ['-'], expected: 'ab' },
        { name: 'all input characters', input: 'aaa', patterns: ['a'], expected: '' },
        {
            name: 'multiple patterns',
            input: ' 4111-1111 ',
            patterns: [' ', '-'],
            expected: '41111111',
        },
        { name: 'duplicate patterns', input: 'a-b--c', patterns: ['-', '-'], expected: 'abc' },
        { name: 'case-sensitive matching', input: 'aAbAa', patterns: ['a'], expected: 'AbA' },
        { name: 'a multicharacter pattern', input: 'abXabY', patterns: ['ab'], expected: 'XY' },
        { name: 'a character class', input: 'a1b2c3', patterns: ['[0-9]'], expected: 'abc' },
        { name: 'an alternation', input: 'cat dog cat', patterns: ['cat|dog'], expected: '  ' },
        { name: 'the wildcard metacharacter', input: 'a.b', patterns: ['.'], expected: '' },
        { name: 'an escaped metacharacter', input: 'a.b..c', patterns: ['\\.'], expected: 'abc' },
        { name: 'an empty pattern', input: 'abc', patterns: [''], expected: 'abc' },
        { name: 'newline characters', input: 'a\nb\nc', patterns: ['\n'], expected: 'abc' },
        { name: 'Unicode characters', input: 'café café', patterns: ['é'], expected: 'caf caf' },
        { name: 'emoji', input: 'a😀b😀', patterns: ['😀'], expected: 'ab' },
        {
            name: 'matches created by an earlier removal',
            input: 'a-b',
            patterns: ['-', 'ab'],
            expected: '',
        },
        {
            name: 'patterns applied in the opposite order',
            input: 'a-b',
            patterns: ['ab', '-'],
            expected: 'ab',
        },
    ])('handles $name', ({ input, patterns, expected }) => {
        expect(removeCharacterFromStringUtility(input, patterns)).toBe(expected);
    });

    it.each(['[', '(', '*', '\\'])('throws for the invalid pattern "%s"', (pattern) => {
        expect(() => removeCharacterFromStringUtility('abc', [pattern])).toThrow(SyntaxError);
    });

    it('validates patterns even when the input is empty', () => {
        expect(() => removeCharacterFromStringUtility('', ['['])).toThrow(SyntaxError);
    });

    it('propagates an invalid pattern after an earlier removal', () => {
        expect(() => removeCharacterFromStringUtility('a-b', ['-', '['])).toThrow(SyntaxError);
    });

    it('leaves the supplied pattern list unchanged', () => {
        const patterns = [' ', '-'];

        expect(removeCharacterFromStringUtility(' a-b ', patterns)).toBe('ab');
        expect(patterns).toEqual([' ', '-']);
    });
});
