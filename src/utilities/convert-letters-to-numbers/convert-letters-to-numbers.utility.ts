/**
 * Expands uppercase ASCII letters to decimal strings, with A=10 through Z=35.
 *
 * Replaces every uppercase ASCII letter. All other characters, including digits,
 * leading zeros, lowercase letters, whitespace and Unicode, remain unchanged.
 * Performs no normalization or input validation, so the result is not necessarily
 * numeric. Callers must validate and uppercase their input when required.
 * Returns a string to preserve leading zeros and avoid integer precision limits.
 *
 * @param input - The string whose uppercase ASCII letters should be expanded.
 * @returns The input with each A–Z replaced by its two-digit decimal value;
 * an empty input returns an empty string.
 * @throws {TypeError} If a non-string input lacks the required replace method.
 *
 * @example
 * ```ts
 * convertLettersToNumbers('AZ001'); // '1035001'
 * convertLettersToNumbers('US0378331005'); // '30280378331005'
 * convertLettersToNumbers('aA-01'); // 'a10-01'
 * convertLettersToNumbers(''); // ''
 * ```
 */
export function convertLettersToNumbers(input: string): string {
    return input.replace(/[A-Z]/g, (character) => String(character.charCodeAt(0) - 55));
}
