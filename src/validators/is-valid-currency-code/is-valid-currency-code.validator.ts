import { normalizeString } from '../../utilities/normalize-string/normalize-string.utility.ts';
import { CURRENCY_CODES } from '../../enums/currency-codes.enum.ts';

/**
 * Checks a string against the bundled currency-code list without regard to case.
 *
 * Trims the code, applies JavaScript toUpperCase() and checks membership in CURRENCY_CODES.
 * Lowercase, mixed case and Unicode uppercase mappings can match the bundled list; there is no
 * separate ASCII or length check. Returns a plain boolean because the original string retains
 * its spelling and whitespace. Does not check a live registry or acceptance by payment services.
 *
 * String inputs are trimmed with String.prototype.trim() before validation. Interior characters,
 * case and Unicode spelling are preserved except for the format-specific rules described here.
 * Non-string runtime inputs are rejected without coercion or calls to their methods.
 * Caller-owned inputs are unchanged.
 *
 * @param code - The currency-code string to look up, in any letter case.
 * @returns True when the documented checks pass after trimming; otherwise false, including for
 * non-string runtime inputs.
 *
 * @example
 * ```ts
 * isValidCurrencyCode('USD'); // true
 * isValidCurrencyCode('EUR'); // true
 * isValidCurrencyCode('usd'); // true
 * isValidCurrencyCode('UsD'); // true (mixed case)
 * isValidCurrencyCode(' USD '); // true (surrounding whitespace is trimmed)
 * isValidCurrencyCode('ＵＳＤ'); // false (full-width letters remain non-ASCII)
 * isValidCurrencyCode('uſd'); // true (Unicode uppercase mapping produces USD)
 * isValidCurrencyCode('ZZZ'); // false (not in the bundled list)
 * isValidCurrencyCode(''); // false
 * ```
 */
export function isValidCurrencyCode(code: string): boolean {
    const normalizedCode = normalizeString(code);
    if (normalizedCode === null) {
        return false;
    }

    return (CURRENCY_CODES as readonly string[]).includes(normalizedCode.toUpperCase());
}
