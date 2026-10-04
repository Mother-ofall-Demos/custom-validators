/**
 * Removes every match of each regular expression pattern from a string.
 *
 * Applies patterns in array order using the global (`g`) flag and case-sensitive
 * matching. Each pattern operates on the result of the previous removal. Entries
 * are regular expression source strings, so metacharacters must be escaped to
 * remove them literally (for example, `'\\.'` removes periods). An empty pattern
 * list leaves the input unchanged. The supplied array is not modified.
 *
 * @param input - The string to process.
 * @param charactersToRemove - Regular expression patterns whose matches are removed.
 * @returns The string after all patterns have been applied.
 * @throws {SyntaxError} If any pattern is an invalid regular expression, even if
 * the input is empty.
 *
 * @example
 * ```ts
 * removeCharacterFromStringUtility('4111 1111-1111', [' ', '-']); // '411111111111'
 * removeCharacterFromStringUtility('a.b.c', ['\\.']); // 'abc'
 * removeCharacterFromStringUtility('a1b2c3', ['[0-9]']); // 'abc'
 * ```
 */
export function removeCharacterFromStringUtility(
    input: string,
    charactersToRemove: string[]
): string {
    let result = input;
    for (const char of charactersToRemove) {
        const regex = new RegExp(char, 'g');
        result = result.replace(regex, '');
    }
    return result;
}
