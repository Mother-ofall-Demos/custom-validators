import { ASCII_CONFUSABLE_CHARACTERS } from '../../enums/ascii-confusable-characters.enum.ts';

/**
 * Detects non-ASCII characters that resemble printable ASCII text in a pinned inventory.
 *
 * Flags Unicode 17.0.0 confusables with entirely printable ASCII mapping targets,
 * plus all fullwidth ASCII forms U+FF01–U+FF5E. Checks original Unicode code points
 * without trimming, normalization, case folding, decoding or runtime coercion.
 * ASCII-only and empty strings return false. A match does not require mixed scripts.
 *
 * This ASCII-focused heuristic can flag legitimate language text. It does not
 * compare strings, implement the full UTS #39 skeleton or detect every lookalike,
 * mixed script, invisible or bidirectional control. Unlisted characters and lone
 * surrogates do not themselves match. False does not establish safety or valid Unicode.
 *
 * @param value - Text to scan for the bundled non-ASCII lookalike characters.
 * @returns True if any code point is listed; false otherwise, including non-string inputs.
 *
 * @example
 * ```ts
 * hasConfusableCharacters('p\u0430ypal'); // true: Cyrillic a
 * hasConfusableCharacters('\uff21dmin'); // true: fullwidth A
 * hasConfusableCharacters('paypal'); // false
 * hasConfusableCharacters('café'); // false
 * ```
 */
export function hasConfusableCharacters(value: string): boolean {
    if (typeof value !== 'string') {
        return false;
    }

    for (const character of value) {
        if (ASCII_CONFUSABLE_CHARACTERS.has(character)) {
            return true;
        }
    }

    return false;
}
