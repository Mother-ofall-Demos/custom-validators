import type { UnicodeNormalizationForm } from '../../types/unicode-normalization-form.type.ts';

/**
 * Checks whether a string is already in the selected Unicode normalization form.
 *
 * Uses native String.prototype.normalize with NFC by default. Empty strings pass.
 * No trimming, case folding or coercion is performed. Lone surrogates follow native
 * normalization behavior and may pass; this does not check well-formed Unicode,
 * visual equivalence, confusables or suitability for identifiers. Unicode data
 * follows the JavaScript runtime.
 *
 * @param value - String to check without modifying it.
 * @param form - Exact uppercase NFC, NFD, NFKC or NFKD; defaults to NFC.
 * @returns True if normalization leaves the string unchanged; false for changed
 * strings, non-string runtime inputs or unsupported runtime forms.
 *
 * @example
 * ```ts
 * isUnicodeNormalized('\u00e9'); // true: NFC
 * isUnicodeNormalized('e\u0301'); // false: decomposed
 * isUnicodeNormalized('e\u0301', 'NFD'); // true
 * isUnicodeNormalized('\ufb00', 'NFKC'); // false: compatibility ligature
 * ```
 */
export function isUnicodeNormalized(
    value: string,
    form: UnicodeNormalizationForm = 'NFC'
): boolean {
    if (typeof value !== 'string') {
        return false;
    }

    if (form !== 'NFC' && form !== 'NFD' && form !== 'NFKC' && form !== 'NFKD') {
        return false;
    }

    return value === value.normalize(form);
}
